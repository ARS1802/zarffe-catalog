import logo from "../assets/Zarffe-logo.jpeg";

export default function Marca({ compacta = false }) {
  return (
    <span className={`marca ${compacta ? "marca-compacta" : ""}`}>
      <span className="marca-simbolo">
        <img src={logo} alt="" />
      </span>
      <span className="marca-texto">
        ZARFFE<span className="marca-legenda">ESSÊNCIA EM CADA DETALHE</span>
      </span>
    </span>
  );
}
