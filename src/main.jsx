// The page is plain HTML. React Bits components mount into it as small islands.
import "./site.css";
import "./site.js";
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Silk from "@/components/Silk";
import CircularCarousel from "@/components/CircularCarousel";
import Counter from "@/components/Counter";
import TiltedCard from "@/components/TiltedCard";
import GlareHover from "@/components/GlareHover";
import { PROJECTS, shotUrl } from "./projects.js";
import { LAUNCH } from "./launch.js";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mount = (id, node) => {
  const el = document.getElementById(id);
  if (el) createRoot(el).render(node);
};

const RING = PROJECTS.map(p => ({ src: shotUrl(p), alt: `${p.name}, ${p.about}`, title: p.name }));
const plateName = document.getElementById("plate-name");
const plateKind = document.getElementById("plate-kind");
const showOnPlate = i => {
  plateName.textContent = PROJECTS[i].name;
  plateKind.textContent = PROJECTS[i].kind;
};

function Ring() {
  const query = "(max-width: 640px)";
  const [small, setSmall] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query), on = () => setSmall(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return (
    <CircularCarousel
      items={RING} preset="panorama" intro="rise" aspectRatio={4 / 3}
      cardWidth={small ? 230 : 400} gap={small ? 14 : 26} cornerRadius={small ? 12 : 18}
      speed={5} parallax={0.25} stretch={0.2} depthFade={0.25} fadeColor="#012c21"
      onChange={showOnPlate}
    />
  );
}

function Countdown() {
  const left = () => Math.max(0, Math.floor((LAUNCH - Date.now()) / 1000));
  const [q, setQ] = useState(left);
  useEffect(() => {
    const t = setInterval(() => setQ(left()), 1000);
    return () => clearInterval(t);
  }, []);
  const units = [["days", Math.floor(q / 86400)], ["hours", Math.floor(q % 86400 / 3600)], ["minutes", Math.floor(q % 3600 / 60)], ["seconds", q % 60]];
  return units.map(([name, value]) => (
    <div key={name}>
      <b><Counter value={value} minDigits={2} direction="down" fontSize="1em" fontWeight={600} fade={0} duration={0.5} /></b>
      <small>{name}</small>
    </div>
  ));
}

function Rail() {
  return [0, 1].flatMap(copy => PROJECTS.map(p => (
    <article className="card" key={copy + p.name}>
      <GlareHover className="ph" width="100%" borderRadius="18px" glareOpacity={0.45} glareAngle={-35}>
        <img src={shotUrl(p)} alt="" loading="lazy" width="1024" height="768" />
      </GlareHover>
      <div className="meta"><div><b>{p.name}</b><small>{p.about}</small></div><em className="tag">{p.kind}</em></div>
    </article>
  )));
}

mount("silk", <Silk color="#05805a" sheenColor="#a9ecca" speed={2.4} scale={0.8} sheen={0.4} depth={0.28} glow={0.25} noiseIntensity={1.1} rotation={0.25} interactionStrength={0.7} paused={reduced} dpr={1} />);
mount("ring", <Ring />);
mount("countdown", <Countdown />);
mount("rail", <Rail />);

// Feature shots tilt toward the pointer; the plain <img> stays in the HTML as the fallback.
document.querySelectorAll(".panel-shot").forEach(el => {
  const img = el.querySelector("img");
  createRoot(el).render(
    <TiltedCard imageSrc={img.getAttribute("src")} altText={img.alt} containerWidth="100%" containerHeight="100%" imageWidth="100%" imageHeight="100%"
      rotateAmplitude={7} scaleOnHover={1.02} radius={20} glare={0.35} shadow={0.45} showTooltip={false} flipOnClick={false} gyroscope={false} intro={false} />
  );
});
