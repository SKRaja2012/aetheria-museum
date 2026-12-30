import * as THREE from 'three';

export const NPC_ROSTER = [
  // 1. Museum Staff (12)
  { name: 'Guard Ramesh', role: 'Security Guard', shirt: 0x0f172a, pants: 0x020617, mode: 'patrol', msg: 'Welcome! Please stay behind the glass vitrines and enjoy the museum safely.' },
  { name: 'Ananya', role: 'Receptionist', shirt: 0xbe123c, pants: 0x1e293b, mode: 'greet', msg: 'Hello! Here is your Aetheria Museum map. Exhibits are arranged around the oval ring.' },
  { name: 'Karthik', role: 'Ticket Staff', shirt: 0x1d4ed8, pants: 0x0f172a, mode: 'greet', msg: 'Ticket verified! Feel free to explore all 5 centerpiece exhibits and 18 wall paintings.' },
  { name: 'Meera', role: 'Tour Guide', shirt: 0x047857, pants: 0x1f2937, mode: 'wander', msg: 'Follow me! Today we are exploring the Golden Knot and the Celestial Orrery.' },
  { name: 'Mr. Nair', role: 'Museum Manager', shirt: 0x334155, pants: 0x0f172a, mode: 'patrol', msg: 'Everything is running smoothly today. Let our staff know if you need anything!' },
  { name: 'Dr. Sen', role: 'Museum Curator', shirt: 0x4c1d95, pants: 0x1e1b4b, mode: 'inspect', msg: 'Each artifact in our glass vitrines is climate-controlled and centuries old.' },
  { name: 'Dr. Rao', role: 'Archaeologist', shirt: 0x92400e, pants: 0x451a03, mode: 'inspect', msg: 'Look closely at the Golden Knot — its metallurgy dates back to 300 BCE!' },
  { name: 'Kavya', role: 'Researcher', shirt: 0x0f766e, pants: 0x134e4a, mode: 'inspect', msg: 'I am documenting the provenance records for our 18 gallery paintings.' },
  { name: 'Suresh', role: 'Cleaner', shirt: 0x0284c7, pants: 0x1e293b, mode: 'clean', msg: 'Keeping the terrazzo floors spotless for all our visitors!' },
  { name: 'Manoj', role: 'Maintenance', shirt: 0xd97706, pants: 0x1f2937, mode: 'patrol', msg: 'Just checking the overhead track-lighting grid and vitrine LEDs.' },
  { name: 'Divya', role: 'Gift Cashier', shirt: 0xdb2777, pants: 0x1e293b, mode: 'greet', msg: 'Don’t forget to pick up a miniature Aether Crystal souvenir on your way out!' },
  { name: 'Priya', role: 'Photographer', shirt: 0x27272a, pants: 0x18181b, mode: 'photo', msg: 'Smile! Capturing candid moments of visitors exploring the gallery.' },

  // 2. Museum Visitors (10)
  { name: 'Aditi', role: 'Adult Visitor', shirt: 0x6366f1, pants: 0x1e293b, mode: 'wander', msg: 'The architecture of this oval hall is breathtaking!' },
  { name: 'Aarav', role: 'Child Visitor', shirt: 0xfacc15, pants: 0x1d4ed8, mode: 'hop', msg: 'Whoa!! Look at the spinning planets in the Celestial Orrery!' },
  { name: 'Sharma Family', role: 'Family Visitor', shirt: 0x10b981, pants: 0x334155, mode: 'wander', msg: 'We love spending our weekend together at Aetheria Museum.' },
  { name: 'Riya (Student)', role: 'Student Group', shirt: 0x3b82f6, pants: 0x1e3a8a, mode: 'wander', msg: 'Taking notes on the Helix of Life for our science project!' },
  { name: 'Lucas', role: 'Tourist', shirt: 0xf97316, pants: 0x475569, mode: 'photo', msg: 'First time visiting! Taking photos of every single painting.' },
  { name: 'Mr. Iyer', role: 'Elderly Visitor', shirt: 0x78716c, pants: 0x292524, mode: 'slow', msg: 'Such a peaceful, spacious gallery to stroll through.' },
  { name: 'Maya & Rohan', role: 'Couple Visitors', shirt: 0xf43f5e, pants: 0x1e293b, mode: 'wander', msg: 'We could spend hours just admiring the artworks together.' },
  { name: 'Elena', role: 'Foreign Tourist', shirt: 0x06b6d4, pants: 0x0f172a, mode: 'photo', msg: 'Magnifique! The lighting on these glass cases is world-class.' },
  { name: 'Vikram', role: 'VIP Visitor', shirt: 0xd4af37, pants: 0x111827, mode: 'wander', msg: 'Private access to the Aether Crystal collection is incredible.' },
  { name: 'Ms. Kapoor', role: 'School Teacher', shirt: 0x7c3aed, pants: 0x1e1b4b, mode: 'wander', msg: 'Students, stay together and observe how the kinetic wave moves!' },

  // 3. Special Interactive NPCs (10)
  { name: 'Zoya', role: 'Diamond Expert', shirt: 0xe2e8f0, pants: 0x334155, mode: 'inspect', msg: 'Notice the refraction index on the Aether Crystal — pure optical perfection.' },
  { name: 'Prof. Roy', role: 'Art Expert', shirt: 0x991b1b, pants: 0x1f2937, mode: 'inspect', msg: 'Each of the 18 square canvases explores bold geometric balance.' },
  { name: 'Dr. Verma', role: 'Scientist', shirt: 0xf8fafc, pants: 0x475569, mode: 'inspect', msg: 'The Harmonic Wave demonstrates coupled-oscillator phase shifts in real time!' },
  { name: 'Prof. Das', role: 'Historian', shirt: 0x854d0e, pants: 0x27272a, mode: 'wander', msg: 'Every civilization leaves behind symbols of eternity like the Golden Knot.' },
  { name: 'Dr. Bose', role: 'Paleontologist', shirt: 0x3f6212, pants: 0x1a2e05, mode: 'inspect', msg: 'Fossilized minerals tell us stories from millions of years ago.' },
  { name: 'Dr. Tara', role: 'Astronomer', shirt: 0x1e3a8a, pants: 0x090d16, mode: 'inspect', msg: 'The Celestial Orrery models planetary resonance around a central star.' },
  { name: 'Karan', role: 'Illusion Specialist', shirt: 0x6b21a8, pants: 0x18181b, mode: 'hop', msg: 'Watch how the glass vitrines create subtle floating reflections!' },
  { name: 'AURA-Bot', role: 'Robot Assistant', shirt: 0x38bdf8, pants: 0x0284c7, mode: 'greet', msg: 'Beep-boop! I am AURA-Bot. Walk up to any exhibit or NPC to learn more!' },
  { name: 'Neha', role: 'Audio Guide', shirt: 0x0d9488, pants: 0x134e4a, mode: 'greet', msg: 'Click any exhibit or use Guided Tour for a full curated walkthrough.' },
  { name: 'Kabir', role: 'Event Host', shirt: 0xe11d48, pants: 0x111827, mode: 'hop', msg: 'Welcome to tonight’s Grand Aetheria Exhibition! Enjoy the festivities!' },
];

export function initNPCSystem(scene, createCharacterFn) {
  const npcs = NPC_ROSTER.map((cfg, i) => {
    const angle = (i / NPC_ROSTER.length) * Math.PI * 2 + (Math.random() * 0.15);
    const rx = 30 + (i % 5) * 6.5;
    const rz = 21 + (i % 5) * 4.5;
    const gender = i % 2 === 0 ? 'male' : 'female';
    const style = {
      skin: [0xf1c27d, 0xe0ac69, 0xffdbac][i % 3],
      hair: [0x1f2937, 0x4a3219, 0x7c2d12, 0x94a3b8][i % 4],
      shirt: cfg.shirt,
      pants: cfg.pants,
    };
    const char = createCharacterFn(style, cfg.name, gender);
    char.position.set(Math.cos(angle) * rx, 0, Math.sin(angle) * rz);
    scene.add(char);

    const speed =
      cfg.mode === 'slow' ? 0.025 :
      cfg.mode === 'greet' || cfg.mode === 'inspect' ? 0.015 :
      (i % 2 === 0 ? 1 : -1) * (0.04 + (i % 3) * 0.015);

    return { ...cfg, char, angle, rx, rz, speed };
  });

  // Dialogue toast UI
  const toast = document.createElement('div');
  toast.id = 'npc-toast';
  toast.style.cssText = `
    position: fixed; right: 24px; bottom: 90px; z-index: 20;
    max-width: 340px; padding: 14px 18px; border-radius: 14px;
    background: rgba(15, 17, 24, 0.88); backdrop-filter: blur(14px);
    border: 1px solid rgba(255,255,255,0.14); border-left: 3px solid #d4af37;
    color: #f4f4f6; font-size: 13px; line-height: 1.45;
    box-shadow: 0 12px 32px rgba(0,0,0,0.45);
    opacity: 0; pointer-events: none; transition: opacity 0.25s ease;
  `;
  document.body.appendChild(toast);

  function update(delta, elapsed, playerPos) {
    let nearest = null;
    let nearestDist = 4.2;

    npcs.forEach((n, idx) => {
      n.angle += n.speed * delta;
      const nx = Math.cos(n.angle) * n.rx;
      const nz = Math.sin(n.angle) * n.rz;
      const dx = nx - n.char.position.x;
      const dz = nz - n.char.position.z;

      const hop = n.mode === 'hop' ? Math.abs(Math.sin(elapsed * 5 + idx)) * 0.16 : 0;
      n.char.position.set(nx, hop, nz);
      if (Math.abs(dx) + Math.abs(dz) > 0.0001) {
        n.char.rotation.y = Math.atan2(dx, dz);
      }

      const swing = Math.sin(elapsed * 5.5 + idx) * 0.35;
      n.char.userData.leftLeg.rotation.x = swing;
      n.char.userData.rightLeg.rotation.x = -swing;

      if (n.mode === 'photo') {
        n.char.userData.rightArm.rotation.x = -1.15 + Math.sin(elapsed * 2) * 0.12;
      } else if (n.mode === 'greet') {
        n.char.userData.rightArm.rotation.x = -0.8 + Math.sin(elapsed * 6) * 0.4;
      } else {
        n.char.userData.leftArm.rotation.x = -swing * 0.6;
        n.char.userData.rightArm.rotation.x = swing * 0.6;
      }

      const d = n.char.position.distanceTo(playerPos);
      if (d < nearestDist) {
        nearestDist = d;
        nearest = n;
      }
    });

    if (nearest) {
      toast.innerHTML = `<div style="font-size:10px;letter-spacing:0.15em;color:#d4af37;font-weight:700;margin-bottom:4px;">${nearest.role.toUpperCase()} • ${nearest.name.toUpperCase()}</div><div>${nearest.msg}</div>`;
      toast.style.opacity = '1';
    } else {
      toast.style.opacity = '0';
    }
  }

  return { update };
}
