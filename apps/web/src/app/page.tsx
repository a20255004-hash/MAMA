import { ArmaLista } from "@/components/ArmaLista";
import { Bienvenida } from "@/components/Bienvenida";
import { Cabecera } from "@/components/Cabecera";
import { CintaGigante } from "@/components/CintaGigante";
import { Compromisos } from "@/components/Compromisos";
import { Dolores } from "@/components/Dolores";
import { Efectos } from "@/components/Efectos";
import { Formas } from "@/components/Formas";
import { Guia } from "@/components/Guia";
import { HoyTeTraemos } from "@/components/HoyTeTraemos";
import { Historia } from "@/components/Historia";
import { Llegamos } from "@/components/Llegamos";
import { Manifiesto } from "@/components/Manifiesto";
import { Pasos } from "@/components/Pasos";
import { Pedir } from "@/components/Pedir";
import { Pie } from "@/components/Pie";
import { Preguntas } from "@/components/Preguntas";
import { ProgresoScroll } from "@/components/ProgresoScroll";
import { Proposito } from "@/components/Proposito";
import { Quien } from "@/components/Quien";
import { Somos } from "@/components/Somos";
import { Suave } from "@/components/Suave";
import { Sumate } from "@/components/Sumate";
import { TuTiempo } from "@/components/TuTiempo";

export default function Pagina() {
  return (
    <>
      <Bienvenida />
      <ProgresoScroll />
      <Efectos />
      <Suave />
      <Cabecera />

      <main id="contenido">
        <Historia />

        <Manifiesto />
        <Dolores />
        <TuTiempo />
        <HoyTeTraemos />
        <Somos />
        <Proposito />
        <Formas />
        <Pasos />
        <ArmaLista />
        <Compromisos />
        <CintaGigante />
        <Quien />
        <Llegamos />
        <Preguntas />
        <Pedir />
        <Sumate />
      </main>

      <Pie />

      <Guia />
    </>
  );
}
