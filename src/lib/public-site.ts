export interface HomeContent {
  seoTitle:string;seoDescription:string;
  heroEyebrow:string;heroTitle:string;heroEmphasis:string;heroDescription:string;
  primaryLabel:string;primaryHref:string;secondaryLabel:string;secondaryHref:string;
  metric1Value:string;metric1Label:string;metric2Value:string;metric2Label:string;metric3Value:string;metric3Label:string;
  servicesEyebrow:string;servicesTitle:string;servicesDescription:string;
  service1Title:string;service1Description:string;service2Title:string;service2Description:string;service3Title:string;service3Description:string;
  campusEyebrow:string;campusTitle:string;campusDescription:string;
  aboutEyebrow:string;aboutTitle:string;aboutDescription:string;contactLabel:string;contactEmail:string;
  teamEyebrow:string;teamTitle:string;teamDescription:string;
  footerTagline:string;footerLocation:string;
}

export const defaultHome:HomeContent={
  seoTitle:'SAPERE | Salud, aprendizaje y acción',seoDescription:'Consultoría y formación en salud para equipos, comunidades e instituciones.',
  heroEyebrow:'Consultoría y formación en salud',heroTitle:'Aprender para',heroEmphasis:'transformar.',heroDescription:'Articulamos evidencia, participación y educación para fortalecer equipos, comunidades y políticas de salud.',
  primaryLabel:'Explorar cursos →',primaryHref:'/cursos',secondaryLabel:'Conocer la consultora',secondaryHref:'#consultoria',
  metric1Value:'+730',metric1Label:'personas formadas',metric2Value:'18',metric2Label:'organizaciones acompañadas',metric3Value:'4,9/5',metric3Label:'valoración promedio',
  servicesEyebrow:'Lo que hacemos',servicesTitle:'Conocimiento aplicado a desafíos reales',servicesDescription:'Trabajamos junto a equipos e instituciones para producir soluciones pertinentes, sostenibles y con impacto.',
  service1Title:'Investigación y evidencia',service1Description:'Estudios, diagnósticos y evaluaciones que convierten información compleja en decisiones útiles.',service2Title:'Diseño participativo',service2Description:'Procesos que integran las voces de comunidades, equipos y actores clave desde el inicio.',service3Title:'Formación de equipos',service3Description:'Experiencias de aprendizaje flexibles que conectan conceptos, práctica y reflexión.',
  campusEyebrow:'Campus SAPERE',campusTitle:'Aprendizajes que puedes llevar a la práctica',campusDescription:'Recorridos asincrónicos, recursos descargables y actividades aplicadas a contextos reales de salud.',
  aboutEyebrow:'Nuestra mirada',aboutTitle:'Salud, acción, participación, equidad, derechos y evidencia.',aboutDescription:'SAPERE nace para acercar conocimiento riguroso a quienes todos los días cuidan, deciden y transforman. Diseñamos cada proyecto con sensibilidad territorial y vocación pedagógica.',contactLabel:'Conversemos sobre tu desafío →',contactEmail:'consultorasapere@gmail.com',
  teamEyebrow:'Nosotras',teamTitle:'Las personas detrás de SAPERE',teamDescription:'Un equipo que combina experiencia en salud, formación y trabajo colaborativo con instituciones y comunidades.'
  ,footerTagline:'Conocimiento que se comparte. Acciones que transforman.',footerLocation:'Santiago · Chile'
};

export interface PublicTeamMember {slug:string;user_id:string|null;display_name:string;role_title:string;short_bio:string;bio:string;location:string;public_email:string;linkedin_url:string;website_url:string;specialties_json:string;avatar_asset_id:string|null;published:number;sort_order:number;updated_at:string}

export async function loadHome(db?:D1Database):Promise<HomeContent>{
  if(!db)return defaultHome;
  const row=await db.prepare("SELECT content_json FROM public_pages WHERE id='home'").first<{content_json:string}>();
  if(!row)return defaultHome;
  try{return {...defaultHome,...JSON.parse(row.content_json)}}catch{return defaultHome}
}

export async function loadPublicTeam(db?:D1Database,includeDrafts=false):Promise<PublicTeamMember[]>{
  if(!db)return [];
  const result=await db.prepare(`SELECT * FROM public_team_members ${includeDrafts?'':"WHERE published=1"} ORDER BY sort_order,display_name`).all<PublicTeamMember>();
  return result.results;
}

export function specialties(member:Pick<PublicTeamMember,'specialties_json'>):string[]{
  try{const value=JSON.parse(member.specialties_json);return Array.isArray(value)?value.filter(item=>typeof item==='string'):[]}catch{return []}
}
