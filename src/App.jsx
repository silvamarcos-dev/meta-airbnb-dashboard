import { useState } from "react";

import {
  gerarRelatorio,
  importarExcel,
} from "./services/api";

import {
  Building2,
  FileSpreadsheet,
  Download,
  BarChart3,
  Wallet,
  Percent,
  Sparkles,
} from "lucide-react";

export default function App() {

  const [loading, setLoading] = useState(false);

  const [excelFile, setExcelFile] = useState(null);

  const [apartamentos, setApartamentos] = useState([]);

  const [apartamentoSelecionado, setApartamentoSelecionado] =
    useState(null);

  async function handleImportExcel() {

    if (!excelFile) {
      alert("Selecione uma planilha");
      return;
    }

    try {

      setLoading(true);

      const data = await importarExcel(excelFile);

      console.log("RESPOSTA BACKEND:", data);

      const listaApartamentos = data.apartamentos || [];

      setApartamentos(listaApartamentos);

      if (listaApartamentos.length > 0) {
        setApartamentoSelecionado(listaApartamentos[0]);
      } else {
        setApartamentoSelecionado(null);
      }

      alert("Planilha importada com sucesso!");

    } catch (error) {

      console.error(error);

      alert("Erro ao importar planilha");

    } finally {

      setLoading(false);

    }
  }

  async function handleGeneratePdf() {

    if (!apartamentoSelecionado) {
      alert("Selecione um apartamento");
      return;
    }

    try {

      setLoading(true);

      const blob = await gerarRelatorio(apartamentoSelecionado);

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");

      a.href = url;

      a.download =
        `relatorio-${apartamentoSelecionado.apartamento}.pdf`;

      document.body.appendChild(a);

      a.click();

      a.remove();

      window.URL.revokeObjectURL(url);

      alert("PDF gerado com sucesso!");

    } catch (error) {

      console.error(error);

      alert("Erro ao gerar PDF");

    } finally {

      setLoading(false);

    }
  }

  function handleSelecionarApartamento(nomeApartamento) {

    const ap = apartamentos.find(
      (item) => item.apartamento === nomeApartamento
    );

    setApartamentoSelecionado(ap);
  }

  return (
    <div className="min-h-screen bg-zinc-100 p-6">

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 lg:grid-cols-[350px_1fr]">

        {/* SIDEBAR */}
        <aside className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">

          <div className="mb-6">

            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
              Dashboard de fechamento
            </span>

            <h1 className="mt-4 text-4xl font-bold leading-tight text-zinc-900">
              Gerar relatório do Airbnb
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-zinc-500">
              Importe a planilha de fechamento, selecione o apartamento
              e gere o PDF automaticamente.
            </p>

          </div>

          {/* IMPORTAÇÃO */}
          <div className="rounded-2xl border border-zinc-200 p-4">

            <div className="flex items-center gap-2">

              <FileSpreadsheet className="h-5 w-5 text-blue-600" />

              <h2 className="font-semibold text-zinc-800">
                Importar planilha
              </h2>

            </div>

            <div className="mt-4">

              <label className="mb-2 block text-sm font-medium text-zinc-600">
                Planilha Excel
              </label>

              <input
                type="file"
                accept=".xlsx,.xls"
                onChange={(e) =>
                  setExcelFile(e.target.files[0])
                }
                className="w-full rounded-xl border border-zinc-300 bg-zinc-50 p-3 text-sm"
              />

            </div>

            <button
              onClick={handleImportExcel}
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >

              <FileSpreadsheet className="h-4 w-4" />

              {loading ? "Importando..." : "Importar Excel"}

            </button>

            <div className="mt-4">

              <label className="mb-2 block text-sm font-medium text-zinc-600">
                Apartamentos importados
              </label>

              <select
                value={apartamentoSelecionado?.apartamento || ""}
                onChange={(e) =>
                  handleSelecionarApartamento(e.target.value)
                }
                className="w-full rounded-xl border border-zinc-300 bg-white p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              >

                <option value="">
                  Selecione um apartamento
                </option>

                {Array.isArray(apartamentos) &&
                  apartamentos.map((ap, index) => (
                    <option
                      key={index}
                      value={ap.apartamento}
                    >
                      {ap.apartamento}
                    </option>
                  ))}

              </select>

            </div>

          </div>

          {/* BOTÕES */}
          <div className="mt-6 space-y-4">

            <button
              onClick={handleGeneratePdf}
              disabled={loading || !apartamentoSelecionado}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
            >

              <Download className="h-4 w-4" />

              {loading ? "Gerando..." : "Gerar PDF"}

            </button>

          </div>

          {/* CARD */}
          <div className="mt-6 rounded-2xl bg-zinc-900 p-5 text-white">

            <div className="flex items-center gap-2">

              <Sparkles className="h-5 w-5 text-yellow-400" />

              <span className="text-sm text-zinc-300">
                Receita líquida
              </span>

            </div>

            <h2 className="mt-3 text-4xl font-bold">

              {apartamentoSelecionado
                ? formatarMoeda(
                    apartamentoSelecionado.receitaLiquida
                  )
                : "R$ 0,00"}

            </h2>

          </div>

        </aside>

        {/* DASHBOARD */}
        <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">

          <div>

            <h2 className="text-3xl font-bold text-zinc-900">
              Dados do fechamento
            </h2>

            <p className="mt-2 text-sm text-zinc-500">
              Os dados são carregados automaticamente pela planilha.
            </p>

          </div>

          {/* CARDS */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">

            <DashboardCard
              icon={<Wallet className="h-5 w-5 text-emerald-600" />}
              title="Receita bruta"
              value={formatarMoeda(
                apartamentoSelecionado?.receitaBruta
              )}
            />

            <DashboardCard
              icon={<BarChart3 className="h-5 w-5 text-red-500" />}
              title="Custos"
              value={formatarMoeda(
                apartamentoSelecionado?.custos
              )}
            />

            <DashboardCard
              icon={<Building2 className="h-5 w-5 text-blue-600" />}
              title="Receita líquida"
              value={formatarMoeda(
                apartamentoSelecionado?.receitaLiquida
              )}
            />

            <DashboardCard
              icon={<Percent className="h-5 w-5 text-violet-600" />}
              title="Ocupação"
              value={`${apartamentoSelecionado?.ocupacao || 100}%`}
            />

          </div>

          {/* DETALHES */}
          <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">

            <Panel title="Custos operacionais">

              <Input
                label="Internet"
                value={formatarMoeda(
                  apartamentoSelecionado?.internet
                )}
              />

              <Input
                label="Copel"
                value={formatarMoeda(
                  apartamentoSelecionado?.copel
                )}
              />

              <Input
                label="Condomínio"
                value={formatarMoeda(
                  apartamentoSelecionado?.condominio
                )}
              />

              <Input
                label="Limpeza"
                value={formatarMoeda(
                  apartamentoSelecionado?.limpeza
                )}
              />

              <Input
                label="Reparos"
                value={formatarMoeda(
                  apartamentoSelecionado?.reparos
                )}
              />

              <Input
                label="Administração"
                value={formatarMoeda(
                  apartamentoSelecionado?.administracao
                )}
              />

            </Panel>

            <Panel title="Informações">

              <Input
                label="Apartamento"
                value={
                  apartamentoSelecionado?.apartamento || "-"
                }
              />

              <Input
                label="Mês"
                value={
                  apartamentoSelecionado?.mes || "-"
                }
              />

              <Input
                label="Ano"
                value={
                  apartamentoSelecionado?.ano || "-"
                }
              />

              <Input
                label="Receita líquida"
                value={formatarMoeda(
                  apartamentoSelecionado?.receitaLiquida
                )}
              />

            </Panel>

          </div>

        </section>

      </div>

    </div>
  );
}

function DashboardCard({ icon, title, value }) {

  return (
    <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5">

      <div className="flex items-center justify-between">

        <span className="text-sm font-medium text-zinc-500">
          {title}
        </span>

        {icon}

      </div>

      <h3 className="mt-4 text-3xl font-bold text-zinc-900">
        {value}
      </h3>

    </div>
  );
}

function Panel({ title, children }) {

  return (
    <div className="rounded-2xl border border-zinc-200 p-5">

      <h3 className="mb-5 text-xl font-semibold text-zinc-900">
        {title}
      </h3>

      <div className="grid grid-cols-2 gap-4">
        {children}
      </div>

    </div>
  );
}

function Input({ label, value }) {

  return (
    <div>

      <label className="mb-2 block text-sm font-medium text-zinc-600">
        {label}
      </label>

      <input
        value={value}
        readOnly
        className="w-full rounded-xl border border-zinc-300 bg-zinc-50 p-3 text-zinc-800 outline-none"
      />

    </div>
  );
}

function formatarMoeda(valor) {

  if (valor == null || isNaN(valor)) {
    return "R$ 0,00";
  }

  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}