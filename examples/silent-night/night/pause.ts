import Phaser from "phaser";

/** Pauses every screen running and opens the menu over them; its Continue resumes exactly those. */
export function openMenu(game: Phaser.Game) {
  const over = game.scene.getScenes(true);
  if (over.length === 0) return; // still loading
  over[0].scene.launch("menu", { over: over.map((scene) => scene.scene.key) });
  for (const scene of over) scene.scene.pause();
}
