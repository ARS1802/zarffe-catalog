import Marca from "../components/Marca.jsx";

const contatos = [
  {
    numero: "01",
    titulo: "WhatsApp",
    texto: "+55 85 9782-0948",
    detalhe: "Uma conversa, muitas possibilidades.",
    href: "https://wa.me/558597820948",
    acao: "Iniciar conversa",
  },
  {
    numero: "02",
    titulo: "E-mail",
    texto: "usezarffe@gmail.com",
    detalhe: "Conte para a gente o que você procura.",
    href: "mailto:usezarffe@gmail.com",
    acao: "Enviar e-mail",
  },
  {
    numero: "03",
    titulo: "Instagram",
    texto: "@zarffe_",
    detalhe: "Acompanhe a Zarffe de perto.",
    href: "https://www.instagram.com/zarffe_/",
    acao: "Visitar perfil",
  },
];

export default function Contato() {
  return (
    <div className="container pagina-contato">
      <nav aria-label="Localização">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <a href="#/">Home</a>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Contato
          </li>
        </ol>
      </nav>
      <header className="pagina-titulo">
        <span className="sobretitulo">VAMOS CONVERSAR</span>
        <h1>
          De perto, é ainda <em>melhor.</em>
        </h1>
        <p>
          Encontre seu próximo essencial. Conheça nossos modelos e fale
          diretamente com a Zarffe.
        </p>
      </header>
      <div className="row g-4 contatos">
        {contatos.map((contato) => (
          <div className="col-md-4" key={contato.titulo}>
            <a
              className="contato-card"
              href={contato.href}
              target={contato.titulo === "E-mail" ? undefined : "_blank"}
              rel="noreferrer"
            >
              <span className="contato-numero">
                {contato.numero}
                <span aria-hidden="true">↗</span>
              </span>
              <h2>{contato.titulo}</h2>
              <p className="contato-valor">{contato.texto}</p>
              <p>{contato.detalhe}</p>
              <span className="link-editorial">
                {contato.acao} <span aria-hidden="true">↗</span>
              </span>
            </a>
          </div>
        ))}
      </div>
      <section
        className="contato-endereco row g-0"
        aria-labelledby="endereco-titulo"
      >
        <div className="col-md-5 contato-marca">
          <Marca />
          <span>De Fortaleza, com identidade.</span>
        </div>
        <div className="col-md-7 contato-local">
          <span className="sobretitulo">VENHA NOS ENCONTRAR</span>
          <h2 id="endereco-titulo">
            Um pedacinho da Zarffe
            <br />
            espera por você.
          </h2>
          <address>
            <strong>Centro Fashion · Setor Azul</strong>
            <br />
            Rua 25 de Março, 1106
            <br />
            Fortaleza, Ceará
          </address>
          <a
            className="btn btn-outline-primary"
            href="https://www.google.com/maps/search/?api=1&query=Centro+Fashion+Setor+Azul+Rua+25+de+Mar%C3%A7o+1106+Fortaleza+CE"
            target="_blank"
            rel="noreferrer"
          >
            Ver localização <span aria-hidden="true">↗</span>
          </a>
        </div>
      </section>
    </div>
  );
}
