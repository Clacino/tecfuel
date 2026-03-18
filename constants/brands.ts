/**
 * Marcas de veículos e máquinas
 * 
 * Este arquivo contém listas de marcas para veículos e máquinas.
 * Para atualizar as listas, edite este arquivo e adicione novas marcas aos arrays correspondentes.
 * 
 * Última atualização: Janeiro 2026
 */

/**
 * Marcas de veículos (caminhões, ônibus, carros, vans, utilitários)
 */
export const VEHICLE_BRANDS = [
  // Marcas brasileiras e internacionais populares
  "Agrale",
  "Audi",
  "BMW",
  "BYD",
  "Caoa Chery",
  "Chevrolet",
  "Citroën",
  "DAF",
  "Fiat",
  "Ford",
  "GWM",
  "Honda",
  "Hyundai",
  "Iveco",
  "JAC",
  "Jeep",
  "Kia",
  "Land Rover",
  "MAN",
  "Marcopolo",
  "Mercedes-Benz",
  "Mitsubishi",
  "Nissan",
  "Peugeot",
  "Ram",
  "Renault",
  "Scania",
  "Shacman",
  "Sinotruk",
  "Toyota",
  "Volkswagen",
  "Volvo",
  "Outro",
].sort();

/**
 * Marcas de máquinas (linha amarela e verde - equipamentos pesados, agrícolas e de construção)
 */
export const MACHINE_BRANDS = [
  // Linha amarela (construção e mineração)
  "Caterpillar",
  "Komatsu",
  "Volvo CE",
  "JCB",
  "Case",
  "New Holland Construction",
  "Hyundai Heavy Industries",
  "Doosan",
  "Hitachi",
  "Liebherr",
  "Sany",
  "XCMG",
  "LiuGong",
  "Terex",
  "Bobcat",
  "Takeuchi",
  "Kubota",
  "Yanmar",
  
  // Linha verde (agrícola)
  "John Deere",
  "Case IH",
  "New Holland Agriculture",
  "Massey Ferguson",
  "Valtra",
  "Fendt",
  "Claas",
  "Agco",
  "Deutz-Fahr",
  "Landini",
  "McCormick",
  "Mahindra",
  "LS Tractor",
  "Kubota",
  "Yanmar",
  "Jacto",
  "Stara",
  "Montana",
  "Jumil",
  "Jan",
  "Outro",
].sort();

/**
 * Retorna a lista de marcas apropriada baseada no tipo de ativo
 */
export function getBrandsByType(type: "vehicle" | "machine" | "other"): string[] {
  switch (type) {
    case "vehicle":
      return VEHICLE_BRANDS;
    case "machine":
      return MACHINE_BRANDS;
    case "other":
      return [];
    default:
      return [];
  }
}
