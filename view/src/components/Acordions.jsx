import Accordion from "react-bootstrap/Accordion";

const rotulos = {
  id: "Código",
  nome: "Nome",
  cor: "Cor",
  descricao: "Descrição",
  tipo: "Tipo",
  comprimento: "Comprimento",
  banho: "Banho",
  metal: "Metal",
  material_id: "Código do material",
  alca_id: "Código da alça",
  ferragem_id: "Código da ferragem",
  ziper_id: "Código do zíper",
};

export default function Acordions({ aspectos, estados, onTentarNovamente }) {
  return (
    <Accordion alwaysOpen className="aspectos">
      {aspectos.map((aspecto) => {
        const estado = estados[aspecto.campo];
        return (
          <Accordion.Item key={aspecto.campo} eventKey={aspecto.campo}>
            <Accordion.Header>{aspecto.titulo}</Accordion.Header>
            <Accordion.Body>
              {!estado || estado.carregando ? (
                <p role="status" className="mb-0">
                  Carregando {aspecto.titulo.toLowerCase()}…
                </p>
              ) : estado.erro ? (
                <div>
                  <p>{estado.erro}</p>
                  <button
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => onTentarNovamente(aspecto)}
                  >
                    Tentar novamente
                  </button>
                </div>
              ) : (
                <dl className="campos-entidade mb-0">
                  {Object.entries(estado.dados).map(([campo, valor]) => (
                    <div key={campo}>
                      <dt>{rotulos[campo] || campo.replaceAll("_", " ")}</dt>
                      <dd>
                        {valor == null || valor === ""
                          ? "Não informado"
                          : typeof valor === "boolean"
                            ? valor
                              ? "Sim"
                              : "Não"
                            : String(valor)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </Accordion.Body>
          </Accordion.Item>
        );
      })}
    </Accordion>
  );
}
