/** Presentación actual de nombres históricos; conserva los valores guardados y los permisos. */
export function formatInstitutionName(value: string): string {
  return value
    .replace(/(?:subsecretar[ií]a|ss\.) de cultura ciudadana y responsabilidad social/gi, "Subsecretaría de Familia y Natalidad")
    .replace(/cultura ciudadana y responsabilidad social/gi, "Familia y Natalidad")
    .replace(/\b(?:DG de la Mujer|Direcci[oó]n de la Mujer)\b/gi, "DG Familia, Natalidad y Conciliación con la Vida Laboral")
    .replace(/\b(?:SSCCYRS|SSCCRS)\b/gi, "SSFN");
}
