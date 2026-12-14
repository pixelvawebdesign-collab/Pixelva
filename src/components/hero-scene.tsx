"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const models = [
  { name: "iPhone 18 Pro Max", creator: "Pro Animator", image: "https://media.sketchfab.com/models/5e40716caa274a789de5b17798ee2e78/thumbnails/ab4a1355b66641cc9f58b13a3debd5c7/4c3b338555304d6f924a14be7b4366b7.jpeg", source: "https://sketchfab.com/3d-models/iphone-18-pro-max-high-quality-3d-model-5e40716caa274a789de5b17798ee2e78", className: "hero-model-phone" },
  { name: "Samsung S26 Ultra", creator: "Sagar Modi", image: "https://media.sketchfab.com/models/7ff228963ea446f39f46a5541f71e352/thumbnails/17ad800a34124dab9940e70b84fabdfb/a7ec6b74adae4375a57095fcdeadefee.jpeg", source: "https://sketchfab.com/3d-models/samsung-s26-ultra-7ff228963ea446f39f46a5541f71e352", className: "hero-model-samsung" },
  { name: "Nothing Phone 4a Pro", creator: "PikkmeStudios", image: "https://media.sketchfab.com/models/0a395ff04c48463fbbe2698332abb15d/thumbnails/c810dff71a7a4beaaba7b5932fb9bf51/3c0e945a30694b6a893611b8090f10fa.jpeg", source: "https://sketchfab.com/3d-models/nothing-phone-4a-pro-3d-model-0a395ff04c48463fbbe2698332abb15d", className: "hero-model-nothing" },
];

export default function HeroScene() {
  return (
    <div className="hero-scene hero-real-model-scene" aria-label="Community-created real device 3D model previews">
      <div className="hero-model-halo halo-one" /><div className="hero-model-halo halo-two" />
      {models.map((model, index) => (
        <motion.article className={"hero-model-card " + model.className} key={model.name}
          animate={{ y: index === 0 ? [0,-16,0] : index === 1 ? [0,18,0] : [0,-11,0], rotateZ: index === 0 ? [-3,1,-3] : index === 1 ? [5,1,5] : [-5,-1,-5], rotateY: index === 0 ? [-8,3,-8] : index === 1 ? [9,-2,9] : [5,-4,5] }}
          transition={{ duration: 7 + index * 1.4, repeat: Infinity, ease: "easeInOut", delay: index * 0.6 }}
          style={{ transformStyle: "preserve-3d" }}>
          <div className="hero-model-image"><Image src={model.image} alt={model.name + " 3D model preview"} width={1024} height={576} unoptimized priority={index === 0} /></div>
          <div className="hero-model-label"><strong>{model.name}</strong><a href={model.source} target="_blank" rel="noreferrer">{model.creator} · CC BY 4.0 ↗</a></div>
        </motion.article>
      ))}
      <span className="hero-model-note">COMMUNITY 3D RENDERS · ATTRIBUTED</span>
    </div>
  );
}
