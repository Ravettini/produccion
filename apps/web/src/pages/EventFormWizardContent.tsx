import { formatInstitutionName } from "../utils/institutionName";
import type { EventStatus } from "../types";
import { Input } from "../components/ui/Input";
import { TextArea } from "../components/ui/TextArea";
import { Select } from "../components/ui/Select";
import { SearchableSelect } from "../components/ui/SearchableSelect";
import { MultiSearchableSelect } from "../components/ui/MultiSearchableSelect";
import { ChoiceCards } from "../components/wizard/ChoiceCards";
import { LocacionesSugeridasPanel } from "../components/domain/LocacionesSugeridasPanel";
import { DIRECCIONES_GENERALES_OPTIONS } from "../config/direccionesGenerales";
import { categoryExtraFields, cateringFields, coberturaBriefFields, COBERTURA_CANALES_BASE, COBERTURA_FORMATO_OPTIONS, INSTAGRAM_CUENTAS, LINKEDIN_CUENTAS, MATERIALES_EXTRA_OPTIONS } from "../config/proposalCategoryFields";
import { getProgramasParaArea } from "../config/programasPorArea";
import { FUNCIONARIOS_OPTIONS } from "../config/funcionarios";
import type { EventFormStepId } from "../config/eventFormWizardSteps";
import type { LocacionSugerida } from "../config/locaciones2026.types";
import { eventStatusHints } from "../utils/labels";
import { parseLocacionesPosibles, joinLocacionesPosibles } from "../utils/sugerirLocaciones";

const PRODUCCION_FORM_EXCLUDE = new Set([
  "horarioCitacion",
  "cantidadPersonas",
  "lugar",
  "pantallaLEDCantidad",
  "microfonosCantidad",
]);

const TIPO_OPCIONES = [
  { value: "Solo informar", label: "Solo informar", description: "Carga informativa de agenda sin solicitud de soporte ni áreas." },
  { value: "Producción", label: "Producción", description: "Técnica, catering, materiales y comunicación." },
  { value: "Institucionales", label: "Institucionales", description: "Eventos formales con autoridades y protocolo." },
  { value: "Cobertura", label: "Cobertura", description: "Registro audiovisual, fotográfico o de prensa." },
  { value: "Otro", label: "Otro", description: "Especificá el tipo en el campo de texto." },
];

const REQUISITOS_ESPACIO = [
  { key: "requiereWifi", label: "WiFi" },
  { key: "requiereAccesibilidad", label: "Accesibilidad" },
  { key: "requiereTecnica", label: "Equipamiento técnico" },
  { key: "requiereEstacionamiento", label: "Estacionamiento" },
  { key: "requiereBackstage", label: "Espacio de Back" },
  { key: "requiereMobiliario", label: "Mobiliario" },
] as const;

export interface EventFormWizardContentProps {
  stepId: EventFormStepId;
  titulo: string;
  setTitulo: (v: string) => void;
  areaSolicitante: string;
  setAreaSolicitante: (v: string) => void;
  fechaTentativa: string;
  setFechaTentativa: (v: string) => void;
  tipoSeleccionados: string[];
  setTipoSeleccionados: (v: string[]) => void;
  tipoOtro: string;
  setTipoOtro: (v: string) => void;
  publico: "EXTERNO" | "INTERNO" | "MIXTO" | "";
  setPublico: (v: "EXTERNO" | "INTERNO" | "MIXTO" | "") => void;
  descripcion: string;
  setDescripcion: (v: string) => void;
  datosProduccion: Record<string, string>;
  setDatosProduccion: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  lugaresSugeridos: LocacionSugerida[];
  lugaresOpciones: { value: string; label: string; codigo?: string }[];
  lugar: string;
  setLugar: (v: string) => void;
  usuarioSolicitante: string;
  setUsuarioSolicitante: (v: string) => void;
  programa: string;
  setPrograma: (v: string) => void;
  funcionario: string[];
  setFuncionario: (v: string[]) => void;
  necesitaAcreditacion: boolean | "";
  setNecesitaAcreditacion: (v: boolean | "") => void;
  linkAcreditacionConvocados: string;
  setLinkAcreditacionConvocados: (v: string) => void;
  estado: EventStatus;
  setEstado: (v: EventStatus) => void;
  estadoOptions: { value: string; label: string }[];
  onEstadoChange: (v: EventStatus) => void;
  motivoCancelacion: string;
  setMotivoCancelacion: (v: string) => void;
  realizacionAsistentes: string;
  setRealizacionAsistentes: (v: string) => void;
  realizacionConvocados: string;
  setRealizacionConvocados: (v: string) => void;
  realizacionImpacto: string;
  setRealizacionImpacto: (v: string) => void;
  isAdmin: boolean;
  /** Institucionales/admin pueden elegir cualquier DG al cargar eventos. */
  canPickAnyArea?: boolean;
  userArea?: string | null;
  userRole?: string | null;
  outsideSsccyrs?: boolean;
  showEstadoSelect: boolean;
}


/**Juan 3:16
 *  "Porque de tal manera amó Dios al mundo, que ha dado a su Hijo unigénito, para que todo aquel que en él cree, no se pierda, mas tenga vida eterna" */

export function EventFormWizardContent(props: EventFormWizardContentProps) {
  const {
    stepId,
    titulo,
    setTitulo,
    areaSolicitante,
    setAreaSolicitante,
    fechaTentativa,
    setFechaTentativa,
    tipoSeleccionados,
    setTipoSeleccionados,
    tipoOtro,
    setTipoOtro,
    publico,
    setPublico,
    descripcion,
    setDescripcion,
    datosProduccion,
    setDatosProduccion,
    lugaresSugeridos,
    lugaresOpciones,
    lugar,
    setLugar,
    usuarioSolicitante,
    setUsuarioSolicitante,
    programa,
    setPrograma,
    funcionario,
    setFuncionario,
    necesitaAcreditacion,
    setNecesitaAcreditacion,
    linkAcreditacionConvocados,
    setLinkAcreditacionConvocados,
    estado,
    motivoCancelacion,
    setMotivoCancelacion,
    realizacionAsistentes,
    setRealizacionAsistentes,
    realizacionConvocados,
    setRealizacionConvocados,
    realizacionImpacto,
    setRealizacionImpacto,
    isAdmin,
    canPickAnyArea = false,
    userArea,
    userRole,
    outsideSsccyrs = false,
    showEstadoSelect,
    estadoOptions,
    onEstadoChange,
  } = props;

  const lockAreaToUser = Boolean(userArea) && !isAdmin && !canPickAnyArea;
  const areaParaProgramas = lockAreaToUser ? (userArea ?? "").trim() : areaSolicitante.trim();
  const opcionesPrograma = getProgramasParaArea(areaParaProgramas);

  switch (stepId) {
    case "titulo":
      return (
        <Input
          label=""
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          required
          placeholder="Ej: Jornada de Gobierno Abierto"
          className="text-center text-lg"
        />
      );

    case "dg-fecha": {
      const currentArea = lockAreaToUser ? (userArea ?? "") : areaSolicitante;
      const rawConvocadas = datosProduccion.dgsConvocadas ?? "";
      const dgsConvocadas: string[] = rawConvocadas.includes(";;")
        ? rawConvocadas.split(";;").map((s) => s.trim()).filter(Boolean)
        : rawConvocadas.split(",").map((s) => s.trim()).filter(Boolean);

      return (
        <div className="space-y-4">
          {lockAreaToUser ? (
            <div className="text-center">
              <p className="text-sm text-slate-500 mb-1">Área solicitante</p>
              <p className="font-medium text-slate-900">{formatInstitutionName(userArea ?? "")}</p>
            </div>
          ) : (
            <Select
              label="Área solicitante"
              options={[
                { value: "", label: "Seleccionar área…" },
                { value: "Institucionales", label: "Institucionales (sin DG / central)" },
                ...DIRECCIONES_GENERALES_OPTIONS,
              ]}
              value={areaSolicitante}
              onChange={(e) => setAreaSolicitante(e.target.value)}
              required
            />
          )}

          <MultiSearchableSelect
            label="DGs co-organizadoras / convocadas (opcional)"
            hint="Si el evento se realiza en conjunto con otras DGs, seleccionalas acá para que puedan verlo y reciban aviso."
            placeholder="Seleccionar DGs convocadas…"
            searchPlaceholder="Buscar Dirección General…"
            options={DIRECCIONES_GENERALES_OPTIONS.filter((d) => d.value !== currentArea)}
            value={dgsConvocadas}
            onChange={(values) =>
              setDatosProduccion((prev) => ({
                ...prev,
                dgsConvocadas: values.join(";;"),
              }))
            }
          />

          <Input
            label="Fecha tentativa"
            type="date"
            value={fechaTentativa}
            onChange={(e) => setFechaTentativa(e.target.value)}
            required
          />
        </div>
      );
    }

    case "tipo": {
      const tipoOpciones =
        outsideSsccyrs || userRole === "VICEJEFATURA"
          ? TIPO_OPCIONES.filter((o) => o.value === "Producción" || o.value === "Cobertura")
          : TIPO_OPCIONES;
      return (
        <div className="space-y-4">
          <ChoiceCards
            options={tipoOpciones}
            value={tipoSeleccionados}
            onChange={(v) => setTipoSeleccionados(v as string[])}
            multiple
            columns={2}
          />
          {tipoSeleccionados.includes("Otro") && (
            <Input
              label="Especificá el otro tipo"
              value={tipoOtro}
              onChange={(e) => setTipoOtro(e.target.value)}
              placeholder="Ej: Jornada, Seminario…"
            />
          )}
        </div>
      );
    }

    case "publico":
      return (
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Público objetivo
            </label>
            <ChoiceCards
              options={[
                { value: "INTERNO", label: "Interno", description: "Solo personal del gobierno." },
                { value: "EXTERNO", label: "Externo", description: "Público general o invitados externos." },
                { value: "MIXTO", label: "Mixto", description: "Combinación de ambos." },
              ]}
              value={publico}
              onChange={(v) => setPublico(v as typeof publico)}
              columns={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Modalidad del evento
            </label>
            <ChoiceCards
              options={[
                { value: "Presencial", label: "Presencial", description: "Actividad física en una locación o sede." },
                { value: "Virtual", label: "Virtual", description: "Transmisión o videollamada online (Teams, Zoom, etc.)." },
                { value: "Híbrido", label: "Híbrido", description: "Participación presencial y virtual simultánea." },
              ]}
              value={datosProduccion.modalidad || "Presencial"}
              onChange={(v) =>
                setDatosProduccion((prev) => ({
                  ...prev,
                  modalidad: Array.isArray(v) ? v[0] ?? "Presencial" : v,
                }))
              }
              columns={3}
            />
          </div>
        </div>
      );

    case "personas":
      return (
        <Input
          label=""
          type="number"
          min={1}
          value={datosProduccion.cantidadPersonas ?? ""}
          onChange={(e) =>
            setDatosProduccion((prev) => ({ ...prev, cantidadPersonas: e.target.value }))
          }
          placeholder="Ej: 80"
          className="text-center text-lg"
        />
      );

    case "requisitos":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {REQUISITOS_ESPACIO.map(({ key, label }) => (
            <Select
              key={key}
              label={label}
              options={[
                { value: "indistinto", label: "Indistinto" },
                { value: "si", label: "Sí, obligatorio" },
                { value: "no", label: "No necesito" },
              ]}
              value={datosProduccion[key] || "indistinto"}
              onChange={(e) =>
                setDatosProduccion((prev) => ({ ...prev, [key]: e.target.value }))
              }
            />
          ))}
        </div>
      );

    case "horarios":
      return (
        <div className="grid gap-4 grid-cols-1">
          <Input
            label="Convocatoria"
            type="time"
            value={datosProduccion.horarioConvocatoria ?? ""}
            onChange={(e) =>
              setDatosProduccion((prev) => ({ ...prev, horarioConvocatoria: e.target.value }))
            }
          />
          <Input
            label="Comienzo"
            type="time"
            value={datosProduccion.horarioComienzo ?? ""}
            onChange={(e) =>
              setDatosProduccion((prev) => ({ ...prev, horarioComienzo: e.target.value }))
            }
          />
          <Input
            label="Break (opcional)"
            type="time"
            value={datosProduccion.horarioBreak ?? ""}
            onChange={(e) =>
              setDatosProduccion((prev) => ({ ...prev, horarioBreak: e.target.value }))
            }
          />
          <Input
            label="Finalización"
            type="time"
            value={datosProduccion.horarioFinalizacion ?? ""}
            onChange={(e) =>
              setDatosProduccion((prev) => ({ ...prev, horarioFinalizacion: e.target.value }))
            }
          />
        </div>
      );

    case "lugar": {
      if (tipoSeleccionados.includes("Solo informar")) {
        return (
          <div className="space-y-4">
            <SearchableSelect
              label="Lugar del evento (opcional)"
              options={[{ value: "", label: "Sin lugar definido" }, ...lugaresOpciones]}
              value={lugar}
              onChange={setLugar}
              placeholder="Elegir del catálogo…"
              searchPlaceholder="Buscar sede, nombre o dirección…"
            />
            <Input
              label="Lugar o dirección (campo libre)"
              value={lugar}
              onChange={(e) => setLugar(e.target.value)}
              placeholder="Ej: sede propia, domicilio o enlace virtual…"
            />
          </div>
        );
      }
      const locacionesPosibles = parseLocacionesPosibles(datosProduccion.locacionesPosibles);
      const setLocacionesPosibles = (values: string[]) => {
        const capped = values.slice(0, 3);
        setDatosProduccion((prev) => ({
          ...prev,
          locacionesPosibles: joinLocacionesPosibles(capped),
        }));
      };
      const toggleLocacion = (value: string) => {
        if (locacionesPosibles.includes(value)) {
          setLocacionesPosibles(locacionesPosibles.filter((v) => v !== value));
        } else if (locacionesPosibles.length < 3) {
          setLocacionesPosibles([...locacionesPosibles, value]);
        }
      };
      const libre = datosProduccion.locacionLibre ?? "";

      return (
        <div className="space-y-5">
          <MultiSearchableSelect
            label="Posibles locaciones"
            hint="Elegí hasta 3 opciones. Después Producción confirma cuál quedó."
            placeholder="Seleccionar locación(es)…"
            searchPlaceholder="Sede, nombre o dirección…"
            options={[
              ...lugaresOpciones,
              ...locacionesPosibles
                .filter((v) => !lugaresOpciones.some((l) => l.value === v))
                .map((v) => ({ value: v, label: v })),
            ]}
            value={locacionesPosibles}
            onChange={setLocacionesPosibles}
            max={3}
            emptyMessage="Sin resultados"
          />
          <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
            <Input
              label="O agregá una locación (campo libre)"
              value={libre}
              onChange={(e) =>
                setDatosProduccion((prev) => ({ ...prev, locacionLibre: e.target.value }))
              }
              placeholder="Ej: sede propia, domicilio, espacio externo…"
              className="flex-1"
            />
            <button
              type="button"
              disabled={!libre.trim() || locacionesPosibles.length >= 3 || locacionesPosibles.includes(libre.trim())}
              onClick={() => {
                const next = libre.trim();
                if (!next || locacionesPosibles.length >= 3) return;
                setLocacionesPosibles([...locacionesPosibles, next]);
                setDatosProduccion((prev) => ({ ...prev, locacionLibre: "" }));
              }}
              className="px-3 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-800"
            >
              Agregar
            </button>
          </div>
          <p className="text-xs text-slate-500 -mt-3">
            Máximo 3. Podés elegir del catálogo o sumar una locación que no figure en la lista.
          </p>
          <div>
            <h3 className="text-sm font-semibold text-slate-800 mb-2">Sugerencias</h3>
            <p className="text-xs text-slate-500 mb-3">
              Según cantidad de personas y requisitos del espacio. Tocá para sumar o quitar.
            </p>
            <LocacionesSugeridasPanel
              sugerencias={lugaresSugeridos}
              seleccionados={locacionesPosibles}
              onToggle={toggleLocacion}
              maxVisible={8}
              maxSeleccion={3}
            />
          </div>
        </div>
      );
    }

    case "descripcion":
      return (
        <div className="space-y-2">
          <TextArea
            label=""
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            required
            rows={6}
            placeholder="Objetivo, dinámica, participantes esperados… Podés incluir links: https://…"
          />
          <p className="text-xs text-slate-500 px-0.5">
            Si pegás una URL (http/https o www), en el detalle del evento queda como link clickeable.
          </p>
        </div>
      );

    case "complementos":
      return (
        <div className="space-y-4">
          <Input
            label="Referente del área solicitante (opcional)"
            value={usuarioSolicitante}
            onChange={(e) => setUsuarioSolicitante(e.target.value)}
            placeholder="Nombre de quien solicita desde el área"
          />
          {opcionesPrograma.length > 0 ? (
            <>
              <SearchableSelect
                label="Programa (opcional)"
                placeholder="Buscar programa…"
                options={[
                  { value: "", label: "— Sin programa —" },
                  ...opcionesPrograma,
                  { value: "__libre__", label: "Otro — escribir a mano" },
                ]}
                value={
                  datosProduccion.programaEsLibre === "si" ||
                  (programa.trim() !== "" &&
                    !opcionesPrograma.some((o) => o.value === programa))
                    ? "__libre__"
                    : programa
                }
                onChange={(value) => {
                  if (value === "__libre__") {
                    setDatosProduccion((prev) => ({ ...prev, programaEsLibre: "si" }));
                    if (opcionesPrograma.some((o) => o.value === programa)) setPrograma("");
                    return;
                  }
                  setDatosProduccion((prev) => ({ ...prev, programaEsLibre: "" }));
                  setPrograma(value);
                }}
              />
              {(datosProduccion.programaEsLibre === "si" ||
                (programa.trim() !== "" &&
                  !opcionesPrograma.some((o) => o.value === programa))) && (
                <Input
                  label="Programa (campo libre)"
                  value={programa}
                  onChange={(e) => setPrograma(e.target.value)}
                  placeholder="Escribí el programa si no está en la lista"
                />
              )}
            </>
          ) : (
            <Input
              label="Programa (opcional)"
              value={programa}
              onChange={(e) => setPrograma(e.target.value)}
            />
          )}
          {tipoSeleccionados.includes("Institucionales") && (
            <MultiSearchableSelect
              label="Funcionario(s)"
              hint="Podés seleccionar varios. Quedan como chips y se guardan separados por coma."
              placeholder="Buscar y marcar uno o más funcionarios…"
              searchPlaceholder="Buscar por nombre…"
              options={[
                { value: "Otro", label: "Otro" },
                ...FUNCIONARIOS_OPTIONS,
              ]}
              value={funcionario}
              onChange={setFuncionario}
              emptyMessage="Ningún funcionario coincide"
            />
          )}
          {(outsideSsccyrs || userRole === "VICEJEFATURA") && (
            <TextArea
              label="¿Tenés pensado invitar a algún funcionario?"
              value={datosProduccion.invitacionFuncionario ?? ""}
              onChange={(e) =>
                setDatosProduccion((prev) => ({
                  ...prev,
                  invitacionFuncionario: e.target.value,
                }))
              }
              rows={4}
              placeholder="Escribí libremente a quién pensás invitar…"
            />
          )}
          <Select
            label="¿Se necesita acreditación? (esto crea un evento en Acreditapp)"
            options={[
              { value: "", label: "Seleccionar…" },
              { value: "true", label: "Sí — crea el evento en Acreditapp" },
              { value: "false", label: "No — cargar convocados/asistidos a mano" },
            ]}
            value={necesitaAcreditacion === "" ? "" : necesitaAcreditacion ? "true" : "false"}
            onChange={(e) =>
              setNecesitaAcreditacion(e.target.value === "" ? "" : e.target.value === "true")
            }
          />
          <p className="text-xs text-slate-500 -mt-1 px-0.5">
            Si marcás Sí, al guardar se crea automáticamente el evento en Acreditapp para gestionar
            la acreditación.
          </p>
          {necesitaAcreditacion === false && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-3">
              <p className="text-sm font-medium text-slate-800">
                Convocados y asistidos (carga manual)
              </p>
              <Input
                label="Convocados"
                type="number"
                min={0}
                value={realizacionConvocados}
                onChange={(e) => setRealizacionConvocados(e.target.value)}
                placeholder="Ej: 150"
              />
              <Input
                label="Asistidos"
                type="number"
                min={0}
                value={realizacionAsistentes}
                onChange={(e) => setRealizacionAsistentes(e.target.value)}
                placeholder="Ej: 120"
              />
            </div>
          )}
          {necesitaAcreditacion === true && (
            <div className="space-y-3">
              <Input
                label="Link a Acreditapp (opcional)"
                value={linkAcreditacionConvocados}
                onChange={(e) => setLinkAcreditacionConvocados(e.target.value)}
                placeholder="Se genera solo al guardar si lo dejás vacío"
              />
              <p className="text-xs text-slate-500 px-0.5">
                Si marcás Sí y no cargás un link, al guardar se crea el evento automáticamente en
                Acreditapp.
              </p>
              <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-3">
                <p className="text-sm font-medium text-slate-800">Opciones en Acreditapp</p>
                <Select
                  label="¿Sumar mesas?"
                  help="Son los mostradores de acreditación el día del evento. Cada mesa es un puesto donde se acredita a la gente. Si marcás Sí, después indicás cuántas mesas van a estar abiertas."
                  options={[
                    { value: "", label: "Seleccionar…" },
                    { value: "si", label: "Sí" },
                    { value: "no", label: "No" },
                  ]}
                  value={datosProduccion.acreditacionMesas ?? ""}
                  onChange={(e) =>
                    setDatosProduccion((prev) => ({
                      ...prev,
                      acreditacionMesas: e.target.value,
                    }))
                  }
                />
                {datosProduccion.acreditacionMesas === "si" && (
                  <Input
                    label="Cantidad de mesas"
                    type="number"
                    min={1}
                    max={100}
                    value={datosProduccion.acreditacionMesaCount ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({
                        ...prev,
                        acreditacionMesaCount: e.target.value,
                      }))
                    }
                    placeholder="Ej: 4"
                  />
                )}
                <Select
                  label="¿Sumar notas?"
                  help="Permite anotar un comentario en cada persona que se acredita. Sirve para dejar un dato extra u observación junto a su registro."
                  options={[
                    { value: "", label: "Seleccionar…" },
                    { value: "si", label: "Sí" },
                    { value: "no", label: "No" },
                  ]}
                  value={datosProduccion.acreditacionNotas ?? ""}
                  onChange={(e) =>
                    setDatosProduccion((prev) => ({
                      ...prev,
                      acreditacionNotas: e.target.value,
                    }))
                  }
                />
                <Select
                  label="¿Enviar acreditados a Google Sheets?"
                  help="Cuando alguien se acredita, sus datos se copian también a una planilla de Google, además de quedar en Acreditapp."
                  options={[
                    { value: "", label: "Seleccionar…" },
                    { value: "si", label: "Sí" },
                    { value: "no", label: "No" },
                  ]}
                  value={datosProduccion.acreditacionSheets ?? ""}
                  onChange={(e) =>
                    setDatosProduccion((prev) => ({
                      ...prev,
                      acreditacionSheets: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          )}
        </div>
      );

    case "catering":
      return (
        <div className="space-y-3">
          {cateringFields.filter((f) => f.key === "catering").map((field) => (
            <Select
              key={field.key}
              label={field.label}
              options={field.options ?? []}
              value={datosProduccion[field.key] ?? ""}
              onChange={(e) =>
                setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
              }
            />
          ))}
          {datosProduccion.catering === "si" &&
            cateringFields
              .filter((f) => f.key !== "catering")
              .map((field) =>
                field.type === "select" && field.options?.length ? (
                  <Select
                    key={field.key}
                    label={field.label}
                    options={field.options}
                    value={datosProduccion[field.key] ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                  />
                ) : (
                  <Input
                    key={field.key}
                    label={field.label}
                    value={datosProduccion[field.key] ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    type={field.type === "number" ? "number" : "text"}
                    placeholder={field.placeholder}
                  />
                )
              )}
        </div>
      );

    case "cobertura": {
      const canales = (datosProduccion.comunicacionMedio ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const formatos = (datosProduccion.coberturaFormato ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const hasIg = canales.includes("Instagram");
      const hasLi = canales.includes("LinkedIn");
      const igCuentas = (datosProduccion.comunicacionInstagram ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const liCuentas = (datosProduccion.comunicacionLinkedin ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      return (
        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
          {coberturaBriefFields.map((field) => {
            if (field.key === "comunicacionMedio") {
              return (
                <div key={field.key} className="space-y-3">
                  <MultiSearchableSelect
                    label={field.label}
                    hint="Elegí el o los canales principales."
                    placeholder="Seleccionar canal(es)…"
                    searchPlaceholder="Buscar canal…"
                    options={COBERTURA_CANALES_BASE}
                    value={canales}
                    onChange={(values) =>
                      setDatosProduccion((prev) => ({
                        ...prev,
                        comunicacionMedio: values.join(", "),
                      }))
                    }
                    emptyMessage="Ningún canal coincide"
                  />
                  {hasIg && (
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                      <MultiSearchableSelect
                        label="Cuentas de Instagram"
                        placeholder="Elegí cuenta(s)…"
                        options={INSTAGRAM_CUENTAS}
                        value={igCuentas}
                        onChange={(values) =>
                          setDatosProduccion((prev) => ({
                            ...prev,
                            comunicacionInstagram: values.join(", "),
                          }))
                        }
                      />
                      <Input
                        label="Instagram — otra cuenta (campo libre)"
                        value={datosProduccion.comunicacionInstagramOtro ?? ""}
                        onChange={(e) =>
                          setDatosProduccion((prev) => ({
                            ...prev,
                            comunicacionInstagramOtro: e.target.value,
                          }))
                        }
                        placeholder="Ej: @cuenta_especifica"
                      />
                    </div>
                  )}
                  {hasLi && (
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                      <MultiSearchableSelect
                        label="Cuentas de LinkedIn"
                        placeholder="Elegí cuenta(s)…"
                        options={LINKEDIN_CUENTAS}
                        value={liCuentas}
                        onChange={(values) =>
                          setDatosProduccion((prev) => ({
                            ...prev,
                            comunicacionLinkedin: values.join(", "),
                          }))
                        }
                      />
                      <Input
                        label="LinkedIn — otra cuenta (campo libre)"
                        value={datosProduccion.comunicacionLinkedinOtro ?? ""}
                        onChange={(e) =>
                          setDatosProduccion((prev) => ({
                            ...prev,
                            comunicacionLinkedinOtro: e.target.value,
                          }))
                        }
                        placeholder="Ej: página o perfil"
                      />
                    </div>
                  )}
                </div>
              );
            }
            if (field.key === "coberturaFormato") {
              return (
                <MultiSearchableSelect
                  key={field.key}
                  label={field.label}
                  hint="Podés elegir más de un formato."
                  placeholder="Seleccionar formato(s)…"
                  searchPlaceholder="Buscar formato…"
                  options={COBERTURA_FORMATO_OPTIONS}
                  value={formatos}
                  onChange={(values) =>
                    setDatosProduccion((prev) => ({
                      ...prev,
                      coberturaFormato: values.join(", "),
                    }))
                  }
                  emptyMessage="Ningún formato coincide"
                />
              );
            }
            if (field.type === "textarea") {
              return (
                <TextArea
                  key={field.key}
                  label={field.label}
                  value={datosProduccion[field.key] ?? ""}
                  onChange={(e) =>
                    setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                  rows={2}
                />
              );
            }
            if (field.type === "select" && field.options?.length) {
              return (
                <Select
                  key={field.key}
                  label={field.label}
                  options={field.options}
                  value={datosProduccion[field.key] ?? ""}
                  onChange={(e) =>
                    setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                  }
                />
              );
            }
            return (
              <Input
                key={field.key}
                label={field.label}
                value={datosProduccion[field.key] ?? ""}
                onChange={(e) =>
                  setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
              />
            );
          })}
        </div>
      );
    }

    case "produccion": {
      const materiales = (datosProduccion.materialesExtra ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const parseCantidades = (raw?: string): Record<string, string> => {
        if (!raw?.trim()) return {};
        try {
          const parsed = JSON.parse(raw) as unknown;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            return parsed as Record<string, string>;
          }
        } catch {
          /* ignore */
        }
        return {};
      };

      const materialesCantidades = parseCantidades(datosProduccion.materialesExtraCantidades);

      const setMaterialesCantidades = (next: Record<string, string>) => {
        setDatosProduccion((prev) => ({
          ...prev,
          materialesExtraCantidades:
            Object.keys(next).length > 0 ? JSON.stringify(next) : "",
        }));
      };

      return (
        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
          {categoryExtraFields.PRODUCCION.filter((f) => !PRODUCCION_FORM_EXCLUDE.has(f.key)).map(
            (field) => (
              <div key={field.key} className="space-y-2">
                {field.type === "textarea" ? (
                  <TextArea
                    label={field.label}
                    value={datosProduccion[field.key] ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    rows={2}
                  />
                ) : field.type === "select" && field.options?.length ? (
                  <Select
                    label={field.label}
                    options={field.options}
                    value={datosProduccion[field.key] ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                  />
                ) : (
                  <Input
                    label={field.label}
                    value={datosProduccion[field.key] ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    type={field.type === "number" ? "number" : "text"}
                  />
                )}
                {field.key === "pantallaLED" && datosProduccion.pantallaLED === "si" && (
                  <Input
                    label="Cantidad pantallas LED"
                    type="number"
                    value={datosProduccion.pantallaLEDCantidad ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({
                        ...prev,
                        pantallaLEDCantidad: e.target.value,
                      }))
                    }
                    placeholder="Ej: 1"
                  />
                )}
                {field.key === "microfonos" && datosProduccion.microfonos === "si" && (
                  <Input
                    label="Cantidad de micrófonos"
                    type="number"
                    value={datosProduccion.microfonosCantidad ?? ""}
                    onChange={(e) =>
                      setDatosProduccion((prev) => ({
                        ...prev,
                        microfonosCantidad: e.target.value,
                      }))
                    }
                    placeholder="Ej: 2"
                  />
                )}
              </div>
            )
          )}
          <MultiSearchableSelect
            label="Materiales extra"
            hint="Rotafolios, cliperas, cables y otros insumos. Después podés indicar la cantidad de cada uno."
            placeholder="Seleccionar materiales…"
            searchPlaceholder="Buscar material…"
            options={MATERIALES_EXTRA_OPTIONS}
            value={materiales}
            onChange={(values) =>
              setDatosProduccion((prev) => {
                const prevCant = parseCantidades(prev.materialesExtraCantidades);
                const nextCant: Record<string, string> = {};
                for (const v of values) {
                  if (prevCant[v]?.trim()) nextCant[v] = prevCant[v];
                }
                return {
                  ...prev,
                  materialesExtra: values.join(", "),
                  materialesExtraCantidades:
                    Object.keys(nextCant).length > 0 ? JSON.stringify(nextCant) : "",
                };
              })
            }
            emptyMessage="Ningún material coincide"
          />
          {materiales.length > 0 && (
            <div className="space-y-2 rounded-lg border border-slate-200 bg-slate-50/80 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Cantidad por material
              </p>
              <div className="space-y-2">
                {materiales.map((item) => {
                  const label =
                    MATERIALES_EXTRA_OPTIONS.find((o) => o.value === item)?.label ?? item;
                  return (
                    <div
                      key={item}
                      className="flex flex-wrap items-center gap-2 sm:gap-3"
                    >
                      <span className="min-w-0 flex-1 text-sm text-slate-800">{label}</span>
                      <div className="w-28 shrink-0">
                        <Input
                          type="number"
                          min={1}
                          value={materialesCantidades[item] ?? ""}
                          onChange={(e) => {
                            const qty = e.target.value.trim();
                            const next = { ...materialesCantidades };
                            if (qty) next[item] = qty;
                            else delete next[item];
                            setMaterialesCantidades(next);
                          }}
                          placeholder="Cant."
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <Input
            label="Otro material (campo libre)"
            value={datosProduccion.materialesExtraOtro ?? ""}
            onChange={(e) =>
              setDatosProduccion((prev) => ({ ...prev, materialesExtraOtro: e.target.value }))
            }
            placeholder="Ej: cinta de embalar, etc."
          />
        </div>
      );
    }

    case "cierre":
      return (
        <div className="space-y-4">
          {showEstadoSelect ? (
            <div className="space-y-1.5">
              <Select
                label="Estado del evento"
                options={estadoOptions}
                value={estado}
                onChange={(e) => onEstadoChange(e.target.value as EventStatus)}
              />
              {eventStatusHints[estado] && (
                <p className="text-xs text-slate-500 px-0.5">{eventStatusHints[estado]}</p>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-600 text-center">
              Listo para guardar. Los pedidos de producción, catering y cobertura se crearán como
              requerimientos pendientes de aprobación.
            </p>
          )}
        </div>
      );

    case "estado-extra":
      if (estado === "CANCELADO") {
        return (
          <TextArea
            label="Motivo de cancelación"
            value={motivoCancelacion}
            onChange={(e) => setMotivoCancelacion(e.target.value)}
            rows={4}
            required
            placeholder="Indicá por qué se cancela el evento"
          />
        );
      }
      return (
        <div className="space-y-4">
          <Input
            label="Cantidad de asistentes"
            type="number"
            min={0}
            value={realizacionAsistentes}
            onChange={(e) => setRealizacionAsistentes(e.target.value)}
          />
          <TextArea
            label="Impacto / comentarios"
            value={realizacionImpacto}
            onChange={(e) => setRealizacionImpacto(e.target.value)}
            rows={3}
          />
        </div>
      );

    default:
      return null;
  }
}
