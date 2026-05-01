export const MODEL_SLUG = "google/gemini-3.1-flash-image-preview";

export const LOOKS = [
  {
    id: "refined-nose",
    title: "Refined Nose",
    category: "Face Shape",
    summary: "A subtle rhinoplasty-style preview with a slightly slimmer bridge and softer tip.",
    prompt:
      "Create a subtle refined nose preview: gently slim the nose bridge, softly refine the nasal tip, and keep the change natural."
  },
  {
    id: "natural-lip-volume",
    title: "Natural Lip Volume",
    category: "Lips",
    summary: "Soft lip fullness with realistic shape and texture.",
    prompt:
      "Add natural-looking lip volume with balanced upper and lower lips, preserving texture, skin detail, and a realistic lip shape."
  },
  {
    id: "foxy-eye-lift",
    title: "Foxy Eye Lift",
    category: "Eyes",
    summary: "A lifted outer-eye look without changing identity.",
    prompt:
      "Create a gentle foxy eye lift effect by subtly lifting the outer eye corners and smoothing the upper eyelid area."
  },
  {
    id: "forehead-smoothing",
    title: "Forehead Smoothing",
    category: "Skin",
    summary: "Botox-style forehead smoothing while keeping normal expression.",
    prompt:
      "Apply a gentle Botox-style forehead smoothing effect while preserving natural expression and normal skin texture."
  },
  {
    id: "warm-skin-tone",
    title: "Warm Skin Tone",
    category: "Skin",
    summary: "A warmer, even skin tone with natural lighting.",
    prompt:
      "Create a warmer, more even skin tone while preserving natural complexion, realistic pores, and the original lighting direction."
  },
  {
    id: "sculpted-jawline",
    title: "Sculpted Jawline",
    category: "Face Shape",
    summary: "A cleaner jawline with soft contour.",
    prompt:
      "Subtly define the jawline and lower face contour, keeping the face realistic and avoiding harsh or dramatic reshaping."
  },
  {
    id: "cheek-filler",
    title: "Cheek Lift",
    category: "Face Shape",
    summary: "A lifted cheek filler-style preview.",
    prompt:
      "Add a gentle cheek filler effect with softly lifted cheekbones, natural volume, and realistic facial balance."
  },
  {
    id: "chin-balance",
    title: "Chin Balance",
    category: "Face Shape",
    summary: "A balanced chin profile and lower-face proportion.",
    prompt:
      "Create a subtle chin balancing preview with slightly improved lower-face proportion and natural contour."
  },
  {
    id: "brow-lift",
    title: "Brow Lift",
    category: "Brows",
    summary: "A softly lifted brow and refreshed eye area.",
    prompt:
      "Apply a subtle brow lift effect, gently raising the brow shape and opening the eye area while keeping the person recognizable."
  },
  {
    id: "under-eye-refresh",
    title: "Under-Eye Refresh",
    category: "Eyes",
    summary: "Tear-trough filler style brightening.",
    prompt:
      "Refresh the under-eye area by softly reducing hollowness and shadows while preserving natural eye shape and skin texture."
  },
  {
    id: "smile-line-soften",
    title: "Smile Line Softening",
    category: "Skin",
    summary: "A gentle softening of nasolabial folds.",
    prompt:
      "Gently soften smile lines around the mouth without removing natural expression or making the skin look plastic."
  },
  {
    id: "soft-buccal-contour",
    title: "Soft Cheek Contour",
    category: "Face Shape",
    summary: "A light buccal contour preview, not hollow.",
    prompt:
      "Create a soft cheek contour effect inspired by buccal fat reduction, but keep it gentle, healthy, and natural."
  },
  {
    id: "teeth-brightening",
    title: "Teeth Brightening",
    category: "Smile",
    summary: "Natural teeth whitening for smiling selfies.",
    prompt:
      "If teeth are visible, brighten them naturally while keeping the smile realistic. If teeth are not visible, keep the mouth natural."
  },
  {
    id: "clear-skin",
    title: "Clear Skin",
    category: "Skin",
    summary: "Blemish smoothing with real skin detail.",
    prompt:
      "Reduce visible blemishes and unevenness while keeping real skin texture, pores, and natural highlights."
  },
  {
    id: "soft-glam",
    title: "Soft Glam",
    category: "Makeup",
    summary: "Polished makeup with neutral tones.",
    prompt:
      "Apply a soft glam makeup look with neutral eyeshadow, refined lashes, natural contour, fresh blush, and satin lips."
  },
  {
    id: "natural-enhancement",
    title: "Natural Enhancement",
    category: "Makeup",
    summary: "A no-makeup makeup look.",
    prompt:
      "Create a natural no-makeup enhancement: even skin, subtle lashes, softly groomed brows, and a healthy lip tint."
  },
  {
    id: "lash-extensions",
    title: "Lash Extensions",
    category: "Eyes",
    summary: "Fuller lashes that still look wearable.",
    prompt:
      "Add realistic eyelash extensions with moderate volume and length, keeping the eye shape natural and elegant."
  },
  {
    id: "brow-reshape",
    title: "Brow Reshape",
    category: "Brows",
    summary: "Cleaner brows with a flattering arch.",
    prompt:
      "Reshape the eyebrows subtly with a cleaner arch, fuller sparse areas, and natural hair texture."
  },
  {
    id: "rose-lip-color",
    title: "Rose Lip Color",
    category: "Lips",
    summary: "A wearable rose lip shade.",
    prompt:
      "Change the lips to a flattering rose-toned color with realistic texture, natural edges, and soft shine."
  },
  {
    id: "glow-up-skin",
    title: "Glow Skin",
    category: "Skin",
    summary: "Fresh luminous skin with healthy highlights.",
    prompt:
      "Create a glowing skin look with subtle luminosity, healthy highlights, and realistic texture. Avoid oily or over-smoothed skin."
  }
];

export function getLookById(id) {
  return LOOKS.find((look) => look.id === id);
}

export function buildBeautyPrompt(look) {
  return [
    "Edit the provided portrait photo into one realistic beauty preview.",
    look.prompt,
    "Preserve the same person, identity, age, ethnicity, face structure, expression, camera angle, and background as much as possible.",
    "Keep the result natural and not aggressive. Do not make the person look like someone else.",
    "Use premium editorial beauty photography quality with realistic skin texture, natural shadows, and believable facial proportions.",
    "Return only the edited image. Do not add text, labels, logos, watermarks, before-and-after borders, or extra people."
  ].join(" ");
}
