import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Download, Eye } from "lucide-react";
import {
  categories,
  categoryKeys,
  levels,
  paces,
  raceDefaults,
  type GiveawayAdmin,
  type GiveawaySettings,
} from "@/lib/giveaway";
import { GiveawayContent } from "./Giveaway";

const field =
  "mt-2 block w-full min-w-0 rounded-sm border border-border bg-black px-3 py-3 text-base outline-primary";
const stateLabels = {
  pending: "Em preparação",
  open: "Inscrições abertas",
  closed: "Inscrições encerradas",
};

export function GiveawayManager({
  onUnauthorized,
  onLogout,
}: {
  onUnauthorized: () => void;
  onLogout: () => void;
}) {
  const [data, setData] = useState<GiveawayAdmin | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [preview, setPreview] = useState<GiveawaySettings | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin?action=giveaway", { cache: "no-store", signal: controller.signal })
      .then(async (res) => {
        if (res.status === 401) {
          onUnauthorized();
          return;
        }
        if (!res.ok) throw new Error();
        const info = (await res.json()) as GiveawayAdmin;
        if (!controller.signal.aborted) setData(info);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setError("Não foi possível carregar a campanha. Tenta novamente.");
      });
    return () => controller.abort();
  }, [refresh, onUnauthorized]);

  function readForm(form: HTMLFormElement): GiveawaySettings {
    const input = new FormData(form);
    const value = (key: string) => String(input.get(key) ?? "").trim();
    return {
      location: value("location"),
      eventDate: value("eventDate"),
      closing: value("closing"),
      post: value("post"),
      rules: value("rules"),
      categories: categoryKeys.filter((key) => input.getAll("category").includes(key)),
    };
  }
  async function change(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !data) return;
    const opening = data.state !== "open";
    const settings = readForm(event.currentTarget);
    if (opening && !settings.categories.length) {
      setError("Escolhe as categorias incluídas no prémio.");
      return;
    }
    if (
      opening &&
      settings.post &&
      !/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/[\w-]+\/?(?:\?[^\s]*)?$/i.test(
        settings.post,
      )
    ) {
      setError("Indica o link da publicação no Instagram ou deixa-o vazio.");
      return;
    }
    const confirmed = new FormData(event.currentTarget).has("confirmed");
    const body = opening
      ? { action: "giveaway-open", revision: data.revision, settings, confirmed }
      : { action: "giveaway-close", revision: data.revision };
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok)
        throw new Error((await res.json()).message || "Não foi possível alterar as inscrições.");
      setPreview(null);
      setData(null);
      setRefresh((i) => i + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível guardar.");
    } finally {
      setBusy(false);
    }
  }
  async function download() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin?action=giveaway-export", { cache: "no-store" });
      if (res.status === 401) {
        onUnauthorized();
        return;
      }
      if (!res.ok) throw new Error();
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = "hybrid-hub-hx365.csv";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Não foi possível exportar a lista. Tenta novamente.");
    } finally {
      setBusy(false);
    }
  }
  const settings = data?.settings ?? raceDefaults;
  const open = data?.state === "open";
  return (
    <section className="mt-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl">Giveaway HX365</h2>
        <div className="flex flex-wrap gap-5 text-sm">
          <a
            className="inline-flex items-center gap-2 text-primary"
            href="/giveaway"
            target="_blank"
            rel="noopener"
          >
            Página pública <ArrowUpRight size={17} />
          </a>
          <button
            onClick={() => {
              setError("");
              setRefresh((i) => i + 1);
            }}
          >
            Atualizar
          </button>
          <button onClick={onLogout}>Sair</button>
        </div>
      </div>
      {data && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 border-y border-border py-5">
            <p>
              <strong className="mr-3 text-primary">{stateLabels[data.state]}</strong> {data.total}{" "}
              participações
            </p>
            <button
              disabled={busy || !data.total}
              className="btn-ghost disabled:opacity-50"
              onClick={download}
            >
              <Download size={16} /> Exportar CSV
            </button>
          </div>
          <form key={data.revision} className="space-y-5 text-sm" onSubmit={change}>
            {open ? (
              <>
                <p>
                  As inscrições fecham automaticamente em {settings.closing.replace("T", " às ")}{" "}
                  (Lisboa). Para corrigir as condições, encerra as inscrições primeiro. Os registos
                  existentes ficam guardados.
                </p>
                <label className="flex items-center gap-3">
                  <input type="checkbox" required className="size-5 accent-primary" /> Quero
                  encerrar as inscrições agora.
                </label>
                <button disabled={busy} className="btn-ghost">
                  Encerrar inscrições
                </button>
              </>
            ) : (
              <>
                <p className="max-w-3xl leading-relaxed text-zinc-300">
                  Confirma os dados da prova com a HX365. Escolhe só as categorias incluídas na
                  oferta. O prazo do giveaway é independente do prazo das inscrições da prova.
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="min-w-0">
                    Data da prova
                    <input
                      className={field}
                      name="eventDate"
                      type="date"
                      defaultValue={settings.eventDate}
                      required
                    />
                  </label>
                  <label className="min-w-0">
                    Fecho do giveaway (hora de Lisboa)
                    <input
                      className={field}
                      type="datetime-local"
                      name="closing"
                      defaultValue={settings.closing}
                      required
                    />
                  </label>
                  <label className="min-w-0">
                    Local da prova
                    <input
                      className={field}
                      name="location"
                      defaultValue={settings.location}
                      minLength={2}
                      maxLength={150}
                      required
                    />
                  </label>
                  <label className="min-w-0">
                    Publicação no Instagram (opcional)
                    <input
                      className={field}
                      name="post"
                      type="url"
                      maxLength={512}
                      defaultValue={settings.post}
                      placeholder="https://www.instagram.com/p/…"
                    />
                  </label>
                </div>
                <fieldset>
                  <legend>Categorias de dupla incluídas</legend>
                  <div className="mt-2 flex flex-wrap gap-3">
                    {categoryKeys.map((key) => (
                      <label
                        key={key}
                        className="flex min-h-11 items-center gap-2 border border-border px-3"
                      >
                        <input
                          type="checkbox"
                          className="size-4 accent-primary"
                          name="category"
                          value={key}
                          defaultChecked={settings.categories.includes(key)}
                        />
                        {categories[key]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <label className="block">
                  Regulamento do giveaway, em português
                  <textarea
                    name="rules"
                    className={field}
                    defaultValue={settings.rules}
                    rows={7}
                    minLength={80}
                    maxLength={16000}
                    required
                    placeholder="Cola aqui o regulamento aprovado, incluindo condições da dupla, prazos, sorteio, contactos, privacidade e autorizações aplicáveis."
                  />
                </label>
                <p className="leading-relaxed text-muted-foreground">
                  Confirma que o regulamento prevê participantes com 18 anos ou mais, uma entrada
                  por pessoa, seguir as duas páginas, gostar da publicação, comentar «EU VOU» e
                  preencher o formulário. Inclui os critérios de compatibilidade da dupla, validação
                  dos vencedores, contacto por email e prazo de conservação dos dados.
                </p>
                <label className="flex items-start gap-3">
                  <input
                    name="confirmed"
                    required
                    type="checkbox"
                    className="size-5 shrink-0 accent-primary"
                  />{" "}
                  Confirmo que a inscrição dupla está assegurada e que validei as condições, o
                  regulamento e as autorizações aplicáveis.
                </label>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={(event) => {
                      if (preview) {
                        setPreview(null);
                        return;
                      }
                      const draft = readForm(event.currentTarget.form!);
                      setPreview({
                        ...draft,
                        categories: draft.categories.length ? draft.categories : categoryKeys,
                      });
                      requestAnimationFrame(() =>
                        document.getElementById("giveaway-preview")?.scrollIntoView(),
                      );
                    }}
                  >
                    <Eye size={16} />
                    {preview ? "Fechar pré-visualização" : "Pré-visualizar formulário"}
                  </button>
                  <button className="btn-primary disabled:opacity-50" disabled={busy}>
                    Abrir inscrições
                  </button>
                </div>
              </>
            )}
          </form>
          {preview && (
            <div id="giveaway-preview" className="border border-border">
              <p className="bg-primary p-4 text-sm font-semibold text-black">
                Pré-visualização privada. Usa dados fictícios. Se ainda não escolheste categorias,
                mostramos todas. Fecha e volta a abrir para atualizar.
              </p>
              <GiveawayContent
                preview
                campaign={{ state: "open", settings: preview, revision: data.revision }}
              />
            </div>
          )}
          {data.total > 0 && (
            <div>
              <h3 className="mt-8">Últimas participações</h3>
              <p className="mt-3 text-sm text-muted-foreground">
                Até 25 respostas. O CSV inclui todas, por ordem de chegada. Confirma a
                elegibilidade, a categoria e se os participantes se conhecem antes de validar a
                dupla.
              </p>
              <ol className="mt-4 divide-y divide-border">
                {data.entries.map((row) => (
                  <li key={row.number} className="space-y-1 break-words py-4 text-sm">
                    <strong className="text-primary">
                      #{row.number} · {row.name}
                    </strong>{" "}
                    · @{row.instagram} · {row.email} · {row.age} anos
                    <p>
                      {row.categories.map((key) => categories[key]).join(", ")} ·{" "}
                      {levels[row.level]} · {paces[row.pace]}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </>
      )}
      {error && (
        <p className="border-l-2 border-primary pl-4" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
