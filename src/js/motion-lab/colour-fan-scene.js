import { colourFans } from "../lib/colour-fans.js";
import {
  AmbientLight, Color, DirectionalLight, Group, Mesh, MeshPhysicalMaterial,
  RoundedBoxGeometry, SphereGeometry,
} from "../../../assets/vendor/laptop-runtime.min.js?v=20260731-1";

export function createColourFans(scene) {
  const key = new DirectionalLight(0xfff1df, 2.6);
  key.position.set(-3, 4, 5);
  const rim = new DirectionalLight(0xbadfff, 2.3);
  rim.position.set(3, 1, -1);
  scene.add(key, rim, new AmbientLight(0xffffff, 1.3));

  const sheet = new RoundedBoxGeometry(0.53, 1.65, 0.064, 4, 0.03);
  const ink = new RoundedBoxGeometry(0.485, 0.73, 0.015, 3, 0.007);
  const band = new RoundedBoxGeometry(0.485, 0.29, 0.015, 3, 0.007);
  const rivet = new SphereGeometry(0.083, 24, 16);
  const fans = colourFans.map(({ colours }, style) => {
    const glass = style === 1;
    const metal = style === 2;
    const rig = new Group();
    scene.add(rig);
    const leaves = colours.map((colour, index) => {
      const pivot = new Group();
      pivot.position.z = index * 0.09;
      const stock = new MeshPhysicalMaterial({
        color: glass ? colour : metal ? "#c69970" : "#eee6d7",
        metalness: metal ? 0.58 : 0.04, roughness: glass ? 0.18 : 0.51,
        transparent: glass, opacity: glass ? 0.76 : 1, clearcoat: glass ? 1 : 0.12,
      });
      const pigment = new MeshPhysicalMaterial({
        color: colour, roughness: metal ? 0.27 : 0.48, metalness: metal ? 0.48 : 0.04,
        clearcoat: glass ? 1 : 0.18,
      });
      const body = new Mesh(sheet, stock);
      body.position.y = 0.64;
      const chip = new Mesh(ink, pigment);
      chip.position.set(0, 1.06, 0.038);
      const tint = pigment.clone();
      tint.color.lerp(new Color("#fff4df"), 0.38);
      const stripe = new Mesh(band, tint);
      stripe.position.set(0, 0.51, 0.038);
      pivot.add(body, chip, stripe);
      rig.add(pivot);
      return pivot;
    });
    const pin = new Mesh(rivet, new MeshPhysicalMaterial({ color: metal ? "#f9d695" : "#ccd4da", metalness: 0.65, roughness: 0.2 }));
    pin.scale.z = 0.65;
    pin.position.z = 0.41;
    rig.add(pin);
    return { rig, leaves };
  });

  return (active, phase) => {
    const wave = phase * Math.PI * 2;
    const open = (1 - Math.cos(wave)) / 2;
    fans.forEach(({ rig, leaves }, style) => {
      rig.visible = style === active;
      if (!rig.visible) return;
      rig.position.y = -0.61;
      rig.rotation.set(-0.22, -0.28 + 0.25 * Math.sin(wave), 0);
      if (style === 2) rig.rotation.y = -0.35 + 0.62 * Math.sin(wave);
      leaves.forEach((leaf, i) => {
        const side = i - 2;
        if (style === 0) {
          leaf.rotation.z = side * (0.10 + 0.44 * open);
        } else if (style === 1) {
          leaf.rotation.z = side * 0.51;
          leaf.rotation.x = 0.24 + 0.29 * Math.sin(wave - i * 0.72);
        } else {
          leaf.rotation.z = -side * (0.27 + 0.37 * open);
          leaf.rotation.y = side * 0.13 * open;
        }
      });
    });
  };
}
