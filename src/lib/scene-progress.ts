/**
 * How far each project's steps have been scrolled (0 to 1), keyed by project id.
 * Written by ProjectSection and read by ParticleField on every frame. It lives
 * outside React state on purpose, so scrolling never causes a re-render.
 */
export const sceneProgress = new Map<string, number>()
