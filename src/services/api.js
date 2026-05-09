const API_URL = "http://localhost:8080";

export async function gerarRelatorio(payload) {
  const response = await fetch(
    `${API_URL}/api/gerar-relatorio`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    throw new Error("Erro ao gerar relatório");
  }

  return await response.blob();
}

export async function importarExcel(file) {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${API_URL}/api/upload-excel`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error("Erro ao importar Excel");
  }

  return await response.json();
}