import {
  AmbientLight, Color, DirectionalLight, Group, Mesh, MeshPhysicalMaterial,
  RoundedBoxGeometry, SphereGeometry,
} from "../../../assets/vendor/laptop-runtime.min.js?v=20260731-1";

export function createStudioPaperFan(scene) {
  const key = new DirectionalLight(0xfff1df, 2.6);
  key.position.set(-3, 4, 5);
  const rim = new DirectionalLight(0xbadfff, 2.3);
  rim.position.set(3, 1, -1);
  scene.add(key, rim, new AmbientLight(0xffffff, 1.3));

  const sheet = new RoundedBoxGeometry(0.53, 1.65, 0.064, 4, 0.03);
  const ink = new RoundedBoxGeometry(0.485, 0.73, 0.015, 3, 0.007);
  const band = new RoundedBoxGeometry(0.485, 0.29, 0.015, 3, 0.007);
  const rivet = new SphereGeometry(0.083, 24, 16);
  const rig = new Group();
  rig.position.y = -0.61;
  scene.add(rig);
  const stock = new MeshPhysicalMaterial({ color: "#eee6d7", metalness: 0.04, roughness: 0.51, clearcoat: 0.12 });
  const colours = ["#7996dc", "#83b7b5", "#b7bd80", "#f0bb6c", "#f78564"];
  const leaves = colours.map((colour, index) => {
    const pivot = new Group();
    pivot.position.z = index * 0.09;
    const pigment = new MeshPhysicalMaterial({ color: colour, roughness: 0.48, metalness: 0.04, clearcoat: 0.18 });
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
  const pin = new Mesh(rivet, new MeshPhysicalMaterial({ color: "#ccd4da", metalness: 0.65, roughness: 0.2 }));
  pin.scale.z = 0.65;
  pin.position.z = 0.41;
  rig.add(pin);

  return (phase) => {
    const wave = phase * Math.PI * 2;
    const open = (1 - Math.cos(wave)) / 2;
    rig.rotation.set(-0.22, -0.28 + 0.25 * Math.sin(wave), 0);
    leaves.forEach((leaf, index) => {
      leaf.rotation.z = (index - 2) * (0.10 + 0.44 * open);
    });
  };
}
