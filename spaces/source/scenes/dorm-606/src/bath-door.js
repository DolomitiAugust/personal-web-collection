// Floor-plan coordinates in metres; +Z points towards the balcony railing.
const start = 2.68;
const end = 3.44;
const hingeX = -0.478;
const hingeZ = start + 0.018;
const width = end - start - 0.038;
const angle = -77 * Math.PI / 180;
export const bathroomDoor = {
  start, end, hingeX, hingeZ, width, angle,
  tipX: hingeX + width * Math.sin(angle),
  tipZ: hingeZ + width * Math.cos(angle)
};
