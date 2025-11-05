import React, { useState, useMemo } from "react";
import * as eva from "@eva-design/eva";
import {
  ApplicationProvider,
  Layout,
  Text,
  Input,
  Divider,
  List,
  ListItem,
  Button,
} from "@ui-kitten/components";

interface Product {
  name: string;
  price: string;
  stock: string;
}

export default function Index() {
  const [value, setValue] = useState("");
  const [description, setDescription] = useState("");
  const [parcela, setParcela] = useState("");
  const [jsonArray, setJsonArray] = useState<Product[]>([
    { name: "Produto A", price: "R$ 10,00", stock: "20" },
    { name: "Produto B", price: "R$ 15,00", stock: "12" },
    { name: "Produto C", price: "R$ 22,00", stock: "8" },
  ]);

  // 🔹 Função que formata o valor em R$
  const formatCurrency = (text: string) => {
    const numericValue = text.replace(/\D/g, ""); // remove não numéricos
    const numberValue = parseFloat(numericValue) / 100;
    if (isNaN(numberValue)) return "";
    return numberValue.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  };

  const handleValueChange = (text: string) => {
    const formatted = formatCurrency(text);
    setValue(formatted);
  };

  // 🔹 Adiciona novo item à lista
  const handleAddItem = () => {
    if (!description || !value || !parcela) return;
    const newItem: Product = { name: description, price: value, stock: parcela };
    setJsonArray((prev) => [...prev, newItem]);
    setDescription("");
    setValue("");
    setParcela("");
  };

  // 🔹 Calcula total de forma eficiente com useMemo
  const totalValue = useMemo(() => {
    const total = jsonArray.reduce((sum, item) => {
      // Remove "R$" e converte para número
      const numeric = parseFloat(
        item.price.replace(/[R$\s.]/g, "").replace(",", ".")
      );
      return sum + (isNaN(numeric) ? 0 : numeric);
    }, 0);

    return total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }, [jsonArray]);

  // 🔹 Renderiza item da lista
  const renderItem = ({ item }: { item: Product }) => (
    <ListItem
      title={() => (
        <Layout
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <Text>{item.name}</Text>
          <Text>{item.price}</Text>
          <Text>{item.stock}</Text>
        </Layout>
      )}
    />
  );

  return (
    <ApplicationProvider {...eva} theme={eva.light}>
      <Layout style={{ flex: 1, padding: 16 }}>
        <Text category="h6" style={{ marginBottom: 12 }}>
          Adicionar produto
        </Text>

        {/* Inputs e botão lado a lado */}
        <Layout
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <Input
            style={{ flex: 1, marginRight: 6 }}
            value={description}
            label="Descrição"
            placeholder="Ex: Camisa"
            onChangeText={setDescription}
          />
          <Input
            style={{ flex: 0.8, marginRight: 6 }}
            value={value}
            label="Valor"
            placeholder="R$ 0,00"
            keyboardType="numeric"
            onChangeText={handleValueChange}
          />
          <Input
            style={{ flex: 0.6, marginRight: 6 }}
            value={parcela}
            label="Parcelas"
            placeholder="Qtd"
            keyboardType="numeric"
            onChangeText={setParcela}
          />
          <Button onPress={handleAddItem}>Adicionar</Button>
        </Layout>

        {/* Cabeçalho da tabela */}
        <Layout
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text category="s1">Descrição</Text>
          <Text category="s1">Valor</Text>
          <Text category="s1">Parcelas</Text>
        </Layout>

        <Divider />

        {/* Lista de produtos */}
        <List<Product>
          data={jsonArray}
          renderItem={renderItem}
          style={{ backgroundColor: "transparent" }}
        />

        <Divider style={{ marginVertical: 8 }} />

        {/* Total */}
        <Layout
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            paddingVertical: 8,
          }}
        >
          <Text category="s1">Total</Text>
          <Text category="s1">{totalValue}</Text>
        </Layout>
      </Layout>
    </ApplicationProvider>
  );
}
