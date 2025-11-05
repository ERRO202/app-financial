import React, { useState, useEffect } from "react";
import { View, ScrollView, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ApplicationProvider,
  Layout,
  Text,
  Input,
  Button,
  Card,
  Divider,
} from "@ui-kitten/components";
import * as eva from "@eva-design/eva";
import { Picker } from "@react-native-picker/picker";
import DateTimePicker from "@react-native-community/datetimepicker";

export default function App() {
  const meses = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const categorias = [
    "Alimentação", "Transporte", "Moradia", "Lazer", "Educação", "Saúde", "Outros"
  ];

  const tipos = ["Pix", "Cartão", "Boleto", "Dinheiro"];

  const [mesSelecionado, setMesSelecionado] = useState(meses[new Date().getMonth()]);
  const [anoSelecionado, setAnoSelecionado] = useState(new Date().getFullYear());
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  const [dataSelecionada, setDataSelecionada] = useState(new Date());

  const [gastos, setGastos] = useState<Record<string, any[]>>({});
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoria, setCategoria] = useState(categorias[0]);
  const [tipo, setTipo] = useState(tipos[0]);
  const [salario, setSalario] = useState("");
  const [rendaExtra, setRendaExtra] = useState("");

  // Carregar dados
  useEffect(() => {
    (async () => {
      const dados = await AsyncStorage.getItem("dadosFinanceiros");
      if (dados) setGastos(JSON.parse(dados));
      const config = await AsyncStorage.getItem("configFinanceira");
      if (config) {
        const { salario, rendaExtra } = JSON.parse(config);
        setSalario(salario || "");
        setRendaExtra(rendaExtra || "");
      }
    })();
  }, []);

  // Salvar gastos
  const salvarDados = async (novosGastos: any) => {
    setGastos(novosGastos);
    await AsyncStorage.setItem("dadosFinanceiros", JSON.stringify(novosGastos));
  };

  const salvarConfig = async () => {
    await AsyncStorage.setItem(
      "configFinanceira",
      JSON.stringify({ salario, rendaExtra })
    );
  };

  const adicionarGasto = async () => {
    if (!descricao || !valor) return;

    const chaveMes = `${mesSelecionado}-${anoSelecionado}`;
    const novosGastos = { ...gastos };
    if (!novosGastos[chaveMes]) novosGastos[chaveMes] = [];
    novosGastos[chaveMes].push({
      descricao,
      valor: parseFloat(valor),
      categoria,
      tipo,
    });

    setDescricao("");
    setValor("");
    await salvarDados(novosGastos);
  };

  const calcularTotais = () => {
    const chaveMes = `${mesSelecionado}-${anoSelecionado}`;
    const lista = gastos[chaveMes] || [];
    const totalGastos = lista.reduce((acc, g) => acc + g.valor, 0);
    const totalRenda =
      parseFloat(salario || "0") + parseFloat(rendaExtra || "0");
    return { totalGastos, totalRenda, saldo: totalRenda - totalGastos };
  };

  const { totalGastos, totalRenda, saldo } = calcularTotais();

  return (
    <ApplicationProvider {...eva} theme={eva.light}>
      <Layout style={{ flex: 1, padding: 16 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
          <Text category="h5" style={{ marginBottom: 8 }}>
            💰 Controle Financeiro
          </Text>

          {/* Seletor de Mês e Ano */}
          <Card style={{ marginBottom: 16 }}>
            <Text category="label">Selecione o Mês e o Ano</Text>

            {Platform.OS === "ios" || Platform.OS === "android" ? (
              <>
                <Button
                  style={{ marginTop: 8 }}
                  onPress={() => setMostrarCalendario(true)}
                >
                  {mesSelecionado} / {anoSelecionado}
                </Button>

                {mostrarCalendario && (
                  <DateTimePicker
                    value={dataSelecionada}
                    mode="date"
                    display="calendar"
                    onChange={(event, selectedDate) => {
                      setMostrarCalendario(false);
                      if (selectedDate) {
                        setDataSelecionada(selectedDate);
                        setMesSelecionado(meses[selectedDate.getMonth()]);
                        setAnoSelecionado(selectedDate.getFullYear());
                      }
                    }}
                  />
                )}
              </>
            ) : (
              <>
                <Picker
                  selectedValue={mesSelecionado}
                  onValueChange={(value) => setMesSelecionado(value)}
                >
                  {meses.map((mes) => (
                    <Picker.Item label={mes} value={mes} key={mes} />
                  ))}
                </Picker>

                <Input
                  label="Ano"
                  keyboardType="numeric"
                  value={anoSelecionado.toString()}
                  onChangeText={(text) =>
                    setAnoSelecionado(parseInt(text) || new Date().getFullYear())
                  }
                />
              </>
            )}
          </Card>

          {/* Configurações */}
          <Card style={{ marginBottom: 16 }}>
            <Text category="h6">Configurações</Text>
            <Input
              label="Salário"
              placeholder="0.00"
              value={salario}
              keyboardType="numeric"
              onChangeText={setSalario}
              style={{ marginBottom: 8 }}
            />
            <Input
              label="Renda Extra"
              placeholder="0.00"
              value={rendaExtra}
              keyboardType="numeric"
              onChangeText={setRendaExtra}
              style={{ marginBottom: 8 }}
            />
            <Button onPress={salvarConfig}>Salvar Configurações</Button>
          </Card>

          {/* Adicionar gasto */}
          <Card style={{ marginBottom: 16 }}>
            <Text category="h6">Adicionar Gasto</Text>
            <Input
              label="Descrição"
              placeholder="Ex: Supermercado"
              value={descricao}
              onChangeText={setDescricao}
              style={{ marginBottom: 8 }}
            />
            <Input
              label="Valor"
              placeholder="0.00"
              keyboardType="numeric"
              value={valor}
              onChangeText={setValor}
              style={{ marginBottom: 8 }}
            />

            <Text category="label">Categoria</Text>
            <Picker
              selectedValue={categoria}
              onValueChange={(value) => setCategoria(value)}
            >
              {categorias.map((cat) => (
                <Picker.Item label={cat} value={cat} key={cat} />
              ))}
            </Picker>

            <Text category="label" style={{ marginTop: 8 }}>
              Tipo
            </Text>
            <Picker
              selectedValue={tipo}
              onValueChange={(value) => setTipo(value)}
            >
              {tipos.map((t) => (
                <Picker.Item label={t} value={t} key={t} />
              ))}
            </Picker>

            <Button style={{ marginTop: 12 }} onPress={adicionarGasto}>
              Adicionar
            </Button>
          </Card>

          {/* Lista de gastos */}
          <Card>
            <Text category="h6">
              Gastos de {mesSelecionado} / {anoSelecionado}
            </Text>
            <Divider style={{ marginVertical: 8 }} />
            {(gastos[`${mesSelecionado}-${anoSelecionado}`] || []).map((gasto, i) => (
              <View key={i} style={{ marginBottom: 8 }}>
                <Text>
                  {gasto.descricao} — R$ {gasto.valor.toFixed(2)} ({gasto.categoria}, {gasto.tipo})
                </Text>
              </View>
            ))}
            <Divider style={{ marginVertical: 8 }} />
            <Text category="s1">💸 Total de Gastos: R$ {totalGastos.toFixed(2)}</Text>
            <Text category="s1">💰 Total de Renda: R$ {totalRenda.toFixed(2)}</Text>
            <Text category="s1">📊 Saldo Final: R$ {saldo.toFixed(2)}</Text>
          </Card>
        </ScrollView>
      </Layout>
    </ApplicationProvider>
  );
}
