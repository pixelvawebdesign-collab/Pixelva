"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const models = [
  {
    name: "iPhone 18",
    badge: "CONCEPT PREVIEW",
    creator: "Ranguel",
    license: "CC BY 4.0",
    image: "https://media.sketchfab.com/models/277f42d6bdd14cf08b47079311575ecb/thumbnails/886d16246a3f4a27bba954497424971b/cd0e4c94356b4b9488d7aed40ff2c1e6.jpeg",
    source: "https://sketchfab.com/3d-models/iphone-18-277f42d6bdd14cf08b47079311575ecb",
    className: "hero-model-phone",
  },
  {
    name: "iPhone 18 Pro",
    badge: "EXACT-NAME MODEL",
    creator: "UnknownOrigin",
    license: "Free Standard",
    embed: "https://sketchfab.com/models/15c2b8a3f9eb439e82ab706debc076bd/embed",
    source: "https://sketchfab.com/3d-models/apple-iphone-18-pro-burgundy-2026-15c2b8a3f9eb439e82ab706debc076bd",
    className: "hero-model-samsung",
  },
  {
    name: "iPhone 18 Pro Max",
    badge: "EXACT-NAME MODEL",
    creator: "Ranguel",
    license: "CC BY 4.0",
    image: "https://media.sketchfab.com/models/00c7189b1cb84cc79dc4d919400f3f03/thumbnails/4e9661c4a41d4498878cff2f7adcfb36/a88a2a12d1164425b2b06ec18341d8ee.jpeg",
    source: "https://sketchfab.com/3d-models/iphone-18-pro-max-00c7189b1cb84cc79dc4d919400f3f03",
    className: "hero-model-nothing",
  },
];

export default function HeroScene() {
  return (
    <div className="hero-scene hero-real-model-scene" aria-label="iPhone 18 family 3D model previews">
      <div className="hero-model-halo halo-one" /><div className="hero-model-halo halo-two" />
      {models.map((model, index) => (
        <motion.article className={"hero-model-card " + model.className} key={model.name}
          animate={{ y: index === 0 ? [0,-16,0] : index === 1 ? [0,18,0] : [0,-11,0], rotateZ: index === 0 ? [-3,1,-3] : index === 1 ? [5,1,5] : [-5,-1,-5], rotateY: index === 0 ? [-8,3,-8] : index === 1 ? [9,-2,9] : [5,-4,5] }}
          transition={{ duration: 7 + index * 1.4, repeat: Infinity, ease: "easeInOut", delay: index * 0.6 }}
          style={{ transformStyle: "preserve-3d" }}>
          <div className="hero-model-image">{model.image ? <Image src={model.image} alt={model.name + " 3D model preview"} width={1024} height={576} unoptimized priority={index === 0} /> : <iframe src={model.embed + "?autostart=1&ui_infos=0&ui_hint=0"} title={model.name + " interactive 3D model"} allow="autoplay; fullscreen; xr-spatial-tracking" allowFullScreen loading="lazy" />}</div>
          <div className="hero-model-label"><strong>{model.name}</strong><span>{model.badge}</span><a href={model.source} target="_blank" rel="noreferrer">{model.creator} · {model.license} ↗</a></div>
        </motion.article>
      ))}
      <span className="hero-model-note">COMMUNITY 3D MODELS · LICENSED / ATTRIBUTED</span>
    </div>
  );
}
