PRAGMA foreign_keys = ON;

-- Rectificación de los cuatro cursos a partir de las propuestas técnicas 2026.
-- No elimina cursos ni usuarios. La estructura académica anterior se reemplaza
-- para que módulos, lecciones, evaluaciones y certificados queden trazables.

DELETE FROM course_modules
WHERE course_slug IN (
  'metodologias-participativas-nineces-juventudes',
  'diplomado-humanizacion-trato-usuario',
  'decreto-21-salud-intercultural',
  'genero-personas-mayores'
);

DELETE FROM course_items
WHERE course_slug IN (
  'metodologias-participativas-nineces-juventudes',
  'diplomado-humanizacion-trato-usuario',
  'decreto-21-salud-intercultural',
  'genero-personas-mayores'
);

UPDATE courses SET
  title = 'Curso Especializado en Metodologías Participativas para la Acción Comunitaria en Salud con Niñeces y Juventudes',
  short_title = 'Metodologías Participativas',
  eyebrow = 'Acción comunitaria con niñeces y juventudes',
  description = 'Fortalece competencias teórico-metodológicas de equipos APS para diseñar, implementar y evaluar procesos participativos con enfoque de derechos, perspectiva generacional, interculturalidad e interseccionalidad, aplicados a desafíos reales de Tarapacá.',
  duration = '80 horas',
  level = 'Especializado',
  modality = 'Mixta: presencial, virtual sincrónica y acompañamiento',
  progress_required = 100,
  passing_score = 70,
  sequential = 1,
  attendance_required = 0,
  grade_scale_min = 1,
  grade_scale_max = 7,
  passing_grade = 4,
  deliverable = 'Plan de Acción Comunitaria APS listo para implementar, construido mediante el Laboratorio Territorial de Innovación Comunitaria APS.',
  updated_at = CURRENT_TIMESTAMP
WHERE slug = 'metodologias-participativas-nineces-juventudes';

UPDATE courses SET
  title = 'Diplomado en Humanización, Trato Usuario y Calidez de la Atención en APS',
  short_title = 'Humanización y Trato Usuario',
  eyebrow = 'Experiencia usuaria, inclusión y calidad en APS',
  description = 'Trayectoria formativa para fortalecer derechos, comunicación efectiva, relación de ayuda, experiencia usuaria, gestión de conflictos, inclusión, accesibilidad y humanización, con transferencia directa a los establecimientos de la Red APS de Tarapacá.',
  duration = '120 horas',
  level = 'Diplomado',
  modality = 'Mixta: presencial, sincrónica, asincrónica y autogestionada',
  progress_required = 100,
  passing_score = 80,
  sequential = 1,
  attendance_required = 0,
  grade_scale_min = 1,
  grade_scale_max = 7,
  passing_grade = 5.5,
  deliverable = 'Proyecto de Mejora de la Humanización aplicable al CESFAM y metodología institucional de Certificación en Humanización para la Red APS de Tarapacá.',
  updated_at = CURRENT_TIMESTAMP
WHERE slug = 'diplomado-humanizacion-trato-usuario';

UPDATE courses SET
  title = 'Decreto 21: Nociones para Implementar Modelos de Salud Intercultural',
  short_title = 'Decreto 21 y Salud Intercultural',
  eyebrow = 'Pertinencia cultural y gestión territorial en APS',
  description = 'Fortalece capacidades de equipos profesionales y técnicos de APS para conocer, aplicar y operacionalizar el Decreto N° 21 mediante análisis territorial, participación indígena, complementariedad de sistemas de salud y planificación intercultural.',
  duration = '60 horas',
  level = 'Especializado',
  modality = 'Mixta: presencial, sincrónica, asincrónica y autogestionada',
  progress_required = 100,
  passing_score = 70,
  sequential = 1,
  attendance_required = 1,
  grade_scale_min = 1,
  grade_scale_max = 7,
  passing_grade = 5.5,
  deliverable = 'Plan de Trabajo territorializado para iniciar o fortalecer la implementación de un Modelo de Salud Intercultural.',
  updated_at = CURRENT_TIMESTAMP
WHERE slug = 'decreto-21-salud-intercultural';

UPDATE courses SET
  title = 'Enfoque de Género en la Atención Integral de Personas Mayores en APS',
  short_title = 'Género y Personas Mayores',
  eyebrow = 'Atención integral, derechos e interseccionalidad',
  description = 'Fortalece competencias técnicas, éticas y metodológicas para incorporar género, diversidad, interseccionalidad, salud mental y derechos humanos en la atención de personas mayores, con resolución interdisciplinaria de casos y mejora institucional.',
  duration = '80 h + 39 h en cápsulas anexas',
  level = 'Especializado',
  modality = 'Mixta con autogestión y acompañamiento por CESFAM',
  progress_required = 100,
  passing_score = 84,
  sequential = 1,
  attendance_required = 1,
  grade_scale_min = 1,
  grade_scale_max = 7,
  passing_grade = 6,
  deliverable = 'Plan Local de Mejoras por CESFAM, acompañado técnicamente, más tres cápsulas autogestionadas anexas y reutilizables.',
  updated_at = CURRENT_TIMESTAMP
WHERE slug = 'genero-personas-mayores';

INSERT INTO course_items (id, course_slug, kind, value, sort_order) VALUES
  ('metp-obj-01','metodologias-participativas-nineces-juventudes','objective','Analizar críticamente las realidades juveniles desde una perspectiva interseccional.',0),
  ('metp-obj-02','metodologias-participativas-nineces-juventudes','objective','Reconocer prácticas adultocéntricas y aplicar enfoques generacionales.',1),
  ('metp-obj-03','metodologias-participativas-nineces-juventudes','objective','Aplicar herramientas participativas para el trabajo comunitario.',2),
  ('metp-obj-04','metodologias-participativas-nineces-juventudes','objective','Incorporar normativa vigente en intervenciones APS.',3),
  ('metp-obj-05','metodologias-participativas-nineces-juventudes','objective','Diseñar un Plan de Acción Comunitaria implementable en el territorio.',4),
  ('metp-res-01','metodologias-participativas-nineces-juventudes','resource_label','Caja de Herramientas Metodológicas impresa y digital',0),
  ('metp-res-02','metodologias-participativas-nineces-juventudes','resource_label','Bitácora del Participante impresa y digital',1),
  ('metp-res-03','metodologias-participativas-nineces-juventudes','resource_label','Kit de Facilitación Comunitaria',2),
  ('metp-res-04','metodologias-participativas-nineces-juventudes','resource_label','Cápsulas, fichas, plantillas, grabaciones y recursos digitales',3),
  ('metp-bib-01','metodologias-participativas-nineces-juventudes','bibliography','Obligatoria · Freire, P. (1970). Pedagogía del oprimido.',0),
  ('metp-bib-02','metodologias-participativas-nineces-juventudes','bibliography','Obligatoria · Fals Borda, O. (1987). Investigación Acción Participativa.',1),
  ('metp-bib-03','metodologias-participativas-nineces-juventudes','bibliography','Obligatoria · Hart, R. (1992). La participación de niños y jóvenes.',2),
  ('metp-bib-04','metodologias-participativas-nineces-juventudes','bibliography','Obligatoria · Convención sobre los Derechos del Niño.',3),
  ('metp-bib-05','metodologias-participativas-nineces-juventudes','bibliography','Obligatoria · Ley N° 20.500 sobre Participación Ciudadana.',4),
  ('metp-bib-06','metodologias-participativas-nineces-juventudes','bibliography','Obligatoria · Orientaciones Técnicas MINSAL sobre Participación Social.',5),
  ('metp-bib-07','metodologias-participativas-nineces-juventudes','bibliography','Complementaria · Estrategia Nacional de Salud vigente.',6),
  ('metp-bib-08','metodologias-participativas-nineces-juventudes','bibliography','Complementaria · Documentos MINSAL sobre juventudes.',7),
  ('metp-bib-09','metodologias-participativas-nineces-juventudes','bibliography','Complementaria · Bibliografía de participación comunitaria en APS.',8),

  ('hum-obj-01','diplomado-humanizacion-trato-usuario','objective','Aplicar el marco normativo de derechos en salud a situaciones habituales de atención en APS.',0),
  ('hum-obj-02','diplomado-humanizacion-trato-usuario','objective','Desarrollar escucha activa, empatía, comunicación efectiva, relación de ayuda y contención emocional.',1),
  ('hum-obj-03','diplomado-humanizacion-trato-usuario','objective','Analizar la experiencia usuaria y usar satisfacción, reclamos y observaciones para mejorar la atención.',2),
  ('hum-obj-04','diplomado-humanizacion-trato-usuario','objective','Aplicar herramientas de prevención, resolución y desescalamiento de conflictos.',3),
  ('hum-obj-05','diplomado-humanizacion-trato-usuario','objective','Incorporar género, interculturalidad, inclusión, accesibilidad y no discriminación.',4),
  ('hum-obj-06','diplomado-humanizacion-trato-usuario','objective','Fortalecer prácticas de atención centrada en la persona y humanización en APS.',5),
  ('hum-obj-07','diplomado-humanizacion-trato-usuario','objective','Adquirir herramientas básicas de comunicación inclusiva y vocabulario funcional de LSCh en salud.',6),
  ('hum-obj-08','diplomado-humanizacion-trato-usuario','objective','Diseñar un proyecto de mejora de humanización aplicable al establecimiento.',7),
  ('hum-res-01','diplomado-humanizacion-trato-usuario','resource_label','Caja de Herramientas para la Humanización APS',0),
  ('hum-res-02','diplomado-humanizacion-trato-usuario','resource_label','Bitácora de Humanización',1),
  ('hum-res-03','diplomado-humanizacion-trato-usuario','resource_label','Guía Práctica de Atención Inclusiva y LSCh',2),
  ('hum-res-04','diplomado-humanizacion-trato-usuario','resource_label','Fichas de casos y tarjetas de role playing',3),
  ('hum-res-05','diplomado-humanizacion-trato-usuario','resource_label','Mapa de Experiencia Usuaria editable',4),
  ('hum-res-06','diplomado-humanizacion-trato-usuario','resource_label','Pauta de Observación de Trato y Algoritmo de Desescalamiento',5),
  ('hum-res-07','diplomado-humanizacion-trato-usuario','resource_label','Cápsulas audiovisuales y aula virtual',6),
  ('hum-res-08','diplomado-humanizacion-trato-usuario','resource_label','Manual de Metodología de Certificación',7),
  ('hum-bib-01','diplomado-humanizacion-trato-usuario','bibliography','Normativa del programa · Ley N° 20.584 sobre derechos y deberes en salud.',0),
  ('hum-bib-02','diplomado-humanizacion-trato-usuario','bibliography','Normativa del programa · Ley N° 21.372 sobre acompañamiento de niños, niñas, adolescentes y personas gestantes.',1),

  ('d21-obj-01','decreto-21-salud-intercultural','objective','Comprender el marco histórico, conceptual y normativo de la salud intercultural y del Decreto N° 21.',0),
  ('d21-obj-02','decreto-21-salud-intercultural','objective','Reconocer cosmovisiones, sistemas de salud propios y medicina tradicional de los pueblos presentes en Tarapacá.',1),
  ('d21-obj-03','decreto-21-salud-intercultural','objective','Articular técnicamente el MAISFC con los Modelos de Salud Intercultural.',2),
  ('d21-obj-04','decreto-21-salud-intercultural','objective','Aplicar metodologías participativas para diagnóstico, diálogo, planificación y evaluación territorial.',3),
  ('d21-obj-05','decreto-21-salud-intercultural','objective','Fortalecer comunicación y vinculación con comunidades y organizaciones indígenas.',4),
  ('d21-obj-06','decreto-21-salud-intercultural','objective','Elaborar un Plan de Trabajo territorializado para implementar o fortalecer un Modelo de Salud Intercultural.',5),
  ('d21-res-01','decreto-21-salud-intercultural','resource_label','Caja de Herramientas para Implementación de Modelos de Salud Intercultural',0),
  ('d21-res-02','decreto-21-salud-intercultural','resource_label','Guía metodológica de planes de trabajo territoriales',1),
  ('d21-res-03','decreto-21-salud-intercultural','resource_label','Kit comunicacional de los 12 componentes del Decreto N° 21',2),
  ('d21-res-04','decreto-21-salud-intercultural','resource_label','Compilación digital de experiencias exitosas',3),
  ('d21-res-05','decreto-21-salud-intercultural','resource_label','Tres cápsulas autoguiadas con controles y trazabilidad',4),
  ('d21-bib-01','decreto-21-salud-intercultural','bibliography','Marco normativo del programa · Decreto N° 21.',0),
  ('d21-bib-02','decreto-21-salud-intercultural','bibliography','Marco normativo del programa · Decreto N° 42.',1),
  ('d21-bib-03','decreto-21-salud-intercultural','bibliography','Marco normativo del programa · Ley N° 20.584.',2),
  ('d21-bib-04','decreto-21-salud-intercultural','bibliography','Marco técnico del programa · Modelo de Atención Integral de Salud Familiar y Comunitaria (MAISFC).',3),

  ('gen-obj-01','genero-personas-mayores','objective','Analizar envejecimiento y desigualdades acumuladas desde género, curso de vida e interseccionalidad.',0),
  ('gen-obj-02','genero-personas-mayores','objective','Abordar salud integral y salud mental considerando feminización del envejecimiento, cuidados y masculinidades.',1),
  ('gen-obj-03','genero-personas-mayores','objective','Reconocer discriminación, violencia, maltrato, negligencia, abandono y vulneración de derechos.',2),
  ('gen-obj-04','genero-personas-mayores','objective','Aplicar análisis multidimensional y resolución interdisciplinaria de casos complejos en APS.',3),
  ('gen-obj-05','genero-personas-mayores','objective','Diseñar un Plan Local de Mejoras por CESFAM, factible y articulado con MAIS y normativa vigente.',4),
  ('gen-obj-06','genero-personas-mayores','objective','Preparar a los equipos para la implementación progresiva de la Ley N° 21.822 y otros marcos pertinentes.',5),
  ('gen-res-01','genero-personas-mayores','resource_label','Caja de Herramientas aplicada para APS',0),
  ('gen-res-02','genero-personas-mayores','resource_label','Compendio de fichas técnicas físico y digital',1),
  ('gen-res-03','genero-personas-mayores','resource_label','Kit de acreditación local',2),
  ('gen-res-04','genero-personas-mayores','resource_label','Decálogo del Buen Trato',3),
  ('gen-res-05','genero-personas-mayores','resource_label','Material participativo para casos, role playing y mitos',4),
  ('gen-res-06','genero-personas-mayores','resource_label','Tres cápsulas anexas compatibles con la plataforma del Servicio',5),
  ('gen-bib-01','genero-personas-mayores','bibliography','Marco del programa · Convención Interamericana sobre la Protección de los Derechos Humanos de las Personas Mayores.',0),
  ('gen-bib-02','genero-personas-mayores','bibliography','Marco del programa · Ley N° 21.822.',1),
  ('gen-bib-03','genero-personas-mayores','bibliography','Marco del programa · Ley N° 20.609.',2),
  ('gen-bib-04','genero-personas-mayores','bibliography','Marco del programa · Ley N° 21.331.',3),
  ('gen-bib-05','genero-personas-mayores','bibliography','Marco del programa · Ley N° 21.120.',4),
  ('gen-bib-06','genero-personas-mayores','bibliography','Marco del programa · Ley N° 21.675.',5),
  ('gen-bib-07','genero-personas-mayores','bibliography','Marco técnico del programa · Modelo de Atención Integral de Salud (MAIS).',6);

INSERT INTO course_modules (id, course_slug, title, description, sort_order, unlock_rule, status) VALUES
  ('metp-m1','metodologias-participativas-nineces-juventudes','Análisis reflexivo de las realidades juveniles','16 h · Enfoque interseccional, cartografía crítica y escucha territorial. Producto: mapa crítico del territorio.',0,'previous_passed','published'),
  ('metp-m2','metodologias-participativas-nineces-juventudes','Juventudes y generaciones','16 h · Adultocentrismo, perspectiva generacional y relaciones de poder. Producto: mapa de relaciones generacionales.',1,'previous_passed','published'),
  ('metp-m3','metodologias-participativas-nineces-juventudes','Salud y bienestar','16 h · Determinantes sociales, salud mental, redes de apoyo y priorización. Producto: diagnóstico participativo.',2,'previous_passed','published'),
  ('metp-m4','metodologias-participativas-nineces-juventudes','Normativa técnica','14 h · Derechos, participación y traducción normativa a la práctica APS. Producto: checklist normativo.',3,'previous_passed','published'),
  ('metp-m5','metodologias-participativas-nineces-juventudes','Metodologías participativas','18 h · Educación Popular, IAP, facilitación y sistematización. Producto: Plan de Acción Comunitaria APS.',4,'previous_passed','published'),

  ('hum-m1','diplomado-humanizacion-trato-usuario','Marco Normativo y Derechos en Salud','Derechos, dignidad, información, consentimiento, acompañamiento y deberes institucionales. Producto: Lista de Chequeo de Derechos y Buen Trato.',0,'previous_passed','published'),
  ('hum-m2','diplomado-humanizacion-trato-usuario','Comunicación efectiva y relación de ayuda','Escucha activa, empatía, comunicación verbal y no verbal, contención emocional y relación de ayuda. Producto: Guía de Comunicación Efectiva.',1,'previous_passed','published'),
  ('hum-m3','diplomado-humanizacion-trato-usuario','Trato Usuario y Experiencia Usuaria','Calidad percibida, satisfacción, puntos de contacto, OIRS, reclamos y aprendizaje organizacional. Producto: Mapa de Experiencia Usuaria.',2,'previous_passed','published'),
  ('hum-m4','diplomado-humanizacion-trato-usuario','Manejo de Conflictos y Situaciones Complejas','Prevención del escalamiento, comunicación en crisis, límites, autocontrol y desescalamiento. Producto: Algoritmo de Desescalamiento.',3,'previous_passed','published'),
  ('hum-m5','diplomado-humanizacion-trato-usuario','Enfoques transversales','Género, interculturalidad, inclusión, diversidad, no discriminación y accesibilidad. Producto: Pauta de Atención Inclusiva.',4,'previous_passed','published'),
  ('hum-m6','diplomado-humanizacion-trato-usuario','Humanización de la Atención en APS','Atención centrada en la persona, dignidad, continuidad, acogida y cultura de buen trato. Producto: Pauta de Observación de Trato Humanizado.',5,'previous_passed','published'),
  ('hum-m7','diplomado-humanizacion-trato-usuario','Inclusión y Lengua de Señas Chilena','Atención a personas sordas, accesibilidad comunicacional y vocabulario funcional en salud validado por instructor/a certificado/a. Producto: Guía Práctica de Atención en LSCh.',6,'previous_passed','published'),
  ('hum-m8','diplomado-humanizacion-trato-usuario','Talleres online y Proyecto de Mejora','Diagnóstico de brecha, diseño, indicadores, validación y plan de implementación. Producto: Proyecto de Mejora de Humanización del CESFAM.',7,'previous_passed','published'),

  ('d21-m1','decreto-21-salud-intercultural','Territorio, pueblos indígenas y salud intercultural','15 h · Historia de Tarapacá, pueblos Aymara, Quechua, Chango, Chipaya y otras culturas; cosmovisiones y sistemas de salud propios. Producto: mapa territorial y sociocultural.',0,'previous_passed','published'),
  ('d21-m2','decreto-21-salud-intercultural','Marco normativo y Decreto N° 21','15 h · Derecho a la salud, pertinencia cultural, Ley N° 20.584, Decretos N° 42 y N° 21, participación, complementariedad y rol del EGI. Producto: autodiagnóstico institucional.',1,'previous_passed','published'),
  ('d21-m3','decreto-21-salud-intercultural','MAISFC, comunicación y trabajo comunitario intercultural','15 h · Articulación MAISFC-MSI, comunicación, participación, diálogo de saberes y sistematización territorial. Producto: diagnóstico participativo y mapa de actores.',2,'previous_passed','published'),
  ('d21-m4','decreto-21-salud-intercultural','Planificación e implementación de Modelos de Salud Intercultural','15 h · Planificación participativa, gestión institucional, pertinencia cultural, seguimiento y mejora continua. Producto: Plan de Trabajo territorializado.',3,'previous_passed','published'),

  ('gen-m1','genero-personas-mayores','Envejecimiento, género e interseccionalidad','20 h · Curso de vida, desigualdades acumuladas, roles, estereotipos, determinantes sociales, derechos y marco normativo. Producto: mapa de brechas.',0,'previous_passed','published'),
  ('gen-m2','genero-personas-mayores','Salud integral y salud mental','20 h · Depresión, ansiedad, duelo, soledad, cognición, riesgo suicida, cuidados, feminización del envejecimiento y masculinidades. Producto: pauta de análisis integral.',1,'previous_passed','published'),
  ('gen-m3','genero-personas-mayores','Derechos, diversidad y vulneración','20 h · Diversidad sexual y de género, autonomía, consentimiento, violencia, maltrato, negligencia y activación de red. Producto: ruta de actuación y criterios de buen trato.',2,'previous_passed','published'),
  ('gen-m4','genero-personas-mayores','Resolución de casos complejos','20 h · Análisis multidimensional, gestión del cuidado, visita domiciliaria, derivación, red intersectorial y mejoras locales. Producto: Plan Local de Mejoras por CESFAM.',3,'previous_passed','published'),
  ('gen-m5','genero-personas-mayores','Cápsula anexa 1 · Ley N° 21.675 y relaciones laborales','Curso autogestionado independiente · mínimo 13 h · Cuatro unidades, recursos, actividades, evaluación por unidad y evaluación final.',4,'previous_passed','published'),
  ('gen-m6','genero-personas-mayores','Cápsula anexa 2 · Abordaje integral de la salud trans','Curso autogestionado independiente · mínimo 13 h · Cuatro unidades, casos, recursos, evaluación por unidad y evaluación final.',5,'previous_passed','published'),
  ('gen-m7','genero-personas-mayores','Cápsula anexa 3 · Salud y bienestar masculino','Curso autogestionado independiente · mínimo 13 h · Cuatro unidades, autoevaluaciones, casos, recursos y evaluación final.',6,'previous_passed','published');

INSERT INTO lessons (id, module_id, course_slug, title, type, duration, sort_order, status, required, journal_enabled) VALUES
  ('metp-pretest','metp-m1','metodologias-participativas-nineces-juventudes','Pre-test diagnóstico','evaluacion','10 min',0,'published',1,0),
  ('metp-realidades','metp-m1','metodologias-participativas-nineces-juventudes','Realidades juveniles, escucha y cartografía crítica','lectura','Módulo de 16 h',1,'published',1,1),
  ('metp-producto-cartografia','metp-m1','metodologias-participativas-nineces-juventudes','Producto modular · Cartografía crítica','evaluacion','Entrega aplicada',2,'published',1,0),
  ('metp-generaciones','metp-m2','metodologias-participativas-nineces-juventudes','Adultocentrismo y perspectiva generacional','lectura','Módulo de 16 h',0,'published',1,1),
  ('metp-producto-relaciones','metp-m2','metodologias-participativas-nineces-juventudes','Producto modular · Mapa de relaciones generacionales','evaluacion','Entrega aplicada',1,'published',1,0),
  ('metp-bienestar','metp-m3','metodologias-participativas-nineces-juventudes','Salud, bienestar y redes de apoyo juveniles','lectura','Módulo de 16 h',0,'published',1,1),
  ('metp-producto-diagnostico','metp-m3','metodologias-participativas-nineces-juventudes','Producto modular · Diagnóstico participativo','evaluacion','Entrega aplicada',1,'published',1,0),
  ('metp-normativa','metp-m4','metodologias-participativas-nineces-juventudes','Normativa, derechos y participación en APS','lectura','Módulo de 14 h',0,'published',1,1),
  ('metp-producto-checklist','metp-m4','metodologias-participativas-nineces-juventudes','Producto modular · Checklist normativo APS','evaluacion','Entrega aplicada',1,'published',1,0),
  ('metp-metodologias','metp-m5','metodologias-participativas-nineces-juventudes','Metodologías participativas para la acción comunitaria','lectura','Módulo de 18 h',0,'published',1,1),
  ('metp-posttest','metp-m5','metodologias-participativas-nineces-juventudes','Post-test de cierre','evaluacion','10 min',1,'published',1,0),
  ('metp-plan-final','metp-m5','metodologias-participativas-nineces-juventudes','Trabajo final · Plan de Acción Comunitaria APS','evaluacion','Entrega final',2,'published',1,0),

  ('hum-derechos','hum-m1','diplomado-humanizacion-trato-usuario','Derechos, dignidad y marco normativo en la atención','lectura','Según cronograma',0,'published',1,1),
  ('hum-pretest','hum-m1','diplomado-humanizacion-trato-usuario','Pre-test diagnóstico','evaluacion','10 min',1,'published',1,0),
  ('hum-comunicacion','hum-m2','diplomado-humanizacion-trato-usuario','Escucha, empatía, contención y relación de ayuda','lectura','Según cronograma',0,'published',1,1),
  ('hum-experiencia','hum-m3','diplomado-humanizacion-trato-usuario','Experiencia usuaria, puntos de contacto y OIRS','lectura','Según cronograma',0,'published',1,1),
  ('hum-caso','hum-m3','diplomado-humanizacion-trato-usuario','Evaluación aplicada · Análisis de caso','evaluacion','Entrega aplicada',1,'published',1,0),
  ('hum-conflictos','hum-m4','diplomado-humanizacion-trato-usuario','Conflictos, crisis y técnicas de desescalamiento','lectura','Según cronograma',0,'published',1,1),
  ('hum-simulacion','hum-m4','diplomado-humanizacion-trato-usuario','Evaluación de habilidades · Simulación','evaluacion','Simulación',1,'published',1,0),
  ('hum-enfoques','hum-m5','diplomado-humanizacion-trato-usuario','Género, interculturalidad, inclusión y accesibilidad','lectura','Según cronograma',0,'published',1,1),
  ('hum-humanizacion','hum-m6','diplomado-humanizacion-trato-usuario','Atención centrada en la persona y trato humanizado','lectura','Según cronograma',0,'published',1,1),
  ('hum-bitacora','hum-m6','diplomado-humanizacion-trato-usuario','Evaluación formativa · Bitácora y actividades asincrónicas','evaluacion','Entrega reflexiva',1,'published',1,0),
  ('hum-lsch','hum-m7','diplomado-humanizacion-trato-usuario','Atención inclusiva y comunicación funcional en LSCh','lectura','Según cronograma',0,'published',1,1),
  ('hum-proyecto','hum-m8','diplomado-humanizacion-trato-usuario','Laboratorio de Humanización APS','lectura','Según cronograma',0,'published',1,1),
  ('hum-posttest','hum-m8','diplomado-humanizacion-trato-usuario','Post-test de cierre','evaluacion','15 min',1,'published',1,0),
  ('hum-proyecto-final','hum-m8','diplomado-humanizacion-trato-usuario','Proyecto final · Mejora de la Humanización del CESFAM','evaluacion','Entrega final',2,'published',1,0),

  ('d21-territorio','d21-m1','decreto-21-salud-intercultural','Cápsula 1 · Territorio, pueblos y sistemas de salud propios','lectura','Módulo de 15 h',0,'published',1,1),
  ('d21-pretest','d21-m1','decreto-21-salud-intercultural','Pre-test diagnóstico','evaluacion','10 min',1,'published',1,0),
  ('d21-control-1','d21-m1','decreto-21-salud-intercultural','Control de cápsula 1 · Territorio y cosmovisiones','evaluacion','15 min',2,'published',1,0),
  ('d21-normativa','d21-m2','decreto-21-salud-intercultural','Cápsula 2 · Marco normativo y Decreto N° 21','lectura','Módulo de 15 h',0,'published',1,1),
  ('d21-control-2','d21-m2','decreto-21-salud-intercultural','Control de cápsula 2 · Implementación normativa','evaluacion','15 min',1,'published',1,0),
  ('d21-prueba-teorica','d21-m2','decreto-21-salud-intercultural','Evaluación teórica · Normativa y cosmovisiones','evaluacion','30 min',2,'published',1,0),
  ('d21-maisfc','d21-m3','decreto-21-salud-intercultural','Cápsula 3 · MAISFC y trabajo comunitario intercultural','lectura','Módulo de 15 h',0,'published',1,1),
  ('d21-control-3','d21-m3','decreto-21-salud-intercultural','Control de cápsula 3 · MAISFC y participación','evaluacion','15 min',1,'published',1,0),
  ('d21-caso','d21-m3','decreto-21-salud-intercultural','Caso territorial aplicado','evaluacion','Entrega grupal',2,'published',1,0),
  ('d21-planificacion','d21-m4','decreto-21-salud-intercultural','Planificación e implementación territorializada','lectura','Módulo de 15 h',0,'published',1,1),
  ('d21-posttest','d21-m4','decreto-21-salud-intercultural','Post-test de cierre','evaluacion','10 min',1,'published',1,0),
  ('d21-plan-final','d21-m4','decreto-21-salud-intercultural','Trabajo final · Plan de Trabajo territorializado','evaluacion','Entrega final',2,'published',1,0),
  ('d21-presentacion','d21-m4','decreto-21-salud-intercultural','Presentación práctica del Plan','evaluacion','Presentación',3,'published',1,0),

  ('gen-envejecimiento','gen-m1','genero-personas-mayores','Envejecimiento, género, curso de vida e interseccionalidad','lectura','Módulo de 20 h',0,'published',1,1),
  ('gen-pretest','gen-m1','genero-personas-mayores','Pre-test diagnóstico y autoevaluación inicial','evaluacion','10 min',1,'published',1,0),
  ('gen-casos','gen-m1','genero-personas-mayores','Evaluación aplicada · Análisis de casos','evaluacion','Entrega aplicada',2,'published',1,0),
  ('gen-salud-mental','gen-m2','genero-personas-mayores','Salud integral, salud mental, cuidados y masculinidades','lectura','Módulo de 20 h',0,'published',1,1),
  ('gen-productos','gen-m2','genero-personas-mayores','Trabajo autogestionado · Producto modular','evaluacion','Entrega aplicada',1,'published',1,0),
  ('gen-derechos','gen-m3','genero-personas-mayores','Diversidad, autonomía, violencia y vulneración de derechos','lectura','Módulo de 20 h',0,'published',1,1),
  ('gen-simulacion','gen-m3','genero-personas-mayores','Evaluación de habilidades · Simulación y role playing','evaluacion','Simulación',1,'published',1,0),
  ('gen-casos-complejos','gen-m4','genero-personas-mayores','Resolución interdisciplinaria de casos complejos','lectura','Módulo de 20 h',0,'published',1,1),
  ('gen-posttest','gen-m4','genero-personas-mayores','Post-test aplicado','evaluacion','15 min',1,'published',1,0),
  ('gen-plan-final','gen-m4','genero-personas-mayores','Trabajo final · Plan Local de Mejoras por CESFAM','evaluacion','Entrega final',2,'published',1,0),
  ('gen-cap-ley','gen-m5','genero-personas-mayores','Ley N° 21.675 y enfoque de género en relaciones laborales','lectura','Mínimo 13 h',0,'published',0,1),
  ('gen-cap-ley-eval','gen-m5','genero-personas-mayores','Evaluación final de la cápsula · Ley N° 21.675','evaluacion','Evaluación final',1,'published',0,0),
  ('gen-cap-trans','gen-m6','genero-personas-mayores','Abordaje integral de la salud trans','lectura','Mínimo 13 h',0,'published',0,1),
  ('gen-cap-trans-eval','gen-m6','genero-personas-mayores','Evaluación final de la cápsula · Salud trans','evaluacion','Evaluación final',1,'published',0,0),
  ('gen-cap-masculino','gen-m7','genero-personas-mayores','Salud y bienestar masculino','lectura','Mínimo 13 h',0,'published',0,1),
  ('gen-cap-masculino-eval','gen-m7','genero-personas-mayores','Evaluación final de la cápsula · Bienestar masculino','evaluacion','Evaluación final',1,'published',0,0);

INSERT INTO content_blocks (id, lesson_id, type, data_json, sort_order) VALUES
  ('metp-realidades-content','metp-realidades','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Comprender las experiencias juveniles desde un enfoque interseccional y reconocer activos, tensiones y desafíos del territorio.</p><h2>Contenidos centrales</h2><ul><li>Realidades juveniles, salud mental, bienestar y participación.</li><li>Enfoque interseccional y pertinencia territorial en Tarapacá.</li><li>Cartografía crítica, diálogo de saberes e historias territoriales.</li></ul><h2>Metodología y producto</h2><p>Trabajo con cartografía crítica, escucha y análisis de experiencias. El módulo culmina con un mapa crítico del territorio que alimenta el Laboratorio Territorial APS.</p>'),0),
  ('metp-generaciones-content','metp-generaciones','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Reconocer prácticas adultocéntricas y aplicar una perspectiva generacional al trabajo comunitario con niñeces y juventudes.</p><h2>Contenidos centrales</h2><ul><li>Adultocentrismo, relaciones de poder y participación significativa.</li><li>Perspectiva generacional como alternativa de análisis y acción.</li><li>Estereotipos, línea de tiempo generacional y mapeo de actores.</li></ul><h2>Metodología y producto</h2><p>Se aplicarán análisis crítico de estereotipos, línea de tiempo y mapa de actores. El producto es un Mapa de Relaciones Generacionales.</p>'),0),
  ('metp-bienestar-content','metp-bienestar','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Aplicar herramientas participativas para comprender determinantes sociales, experiencias de bienestar y redes de apoyo juveniles.</p><h2>Contenidos centrales</h2><ul><li>Salud mental, bienestar y determinantes territoriales.</li><li>Redes comunitarias y articulación con APS.</li><li>Escucha activa, mapeo de redes y priorización participativa.</li></ul><h2>Metodología y producto</h2><p>El trabajo combina casos, mapeo comunitario y priorización para construir una Plantilla de Diagnóstico Participativo.</p>'),0),
  ('metp-normativa-content','metp-normativa','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Incorporar normativa vigente en el diseño e implementación de intervenciones con niñeces y juventudes en APS.</p><h2>Contenidos centrales</h2><ul><li>Convención sobre los Derechos del Niño.</li><li>Ley N° 20.500 sobre Participación Ciudadana.</li><li>Orientaciones Técnicas MINSAL sobre Participación Social.</li><li>Traducción del marco normativo a decisiones y prácticas territoriales.</li></ul><h2>Metodología y producto</h2><p>Análisis normativo y estudio de casos para elaborar un Checklist Normativo APS.</p>'),0),
  ('metp-metodologias-content','metp-metodologias','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Diseñar estrategias participativas para la acción comunitaria con niñeces y juventudes y transferirlas a un desafío real del establecimiento.</p><h2>Contenidos centrales</h2><ul><li>Educación Popular e Investigación Acción Participativa.</li><li>Facilitación grupal, Fotovoz, Teatro Foro y cartografía crítica.</li><li>Sistematización participativa, árbol de problemas y mapeo de redes.</li></ul><h2>Producto final</h2><p>Plan de Acción Comunitaria APS con territorio, población objetivo, diagnóstico participativo, metodología, cronograma e indicadores. La Caja de Herramientas y la bitácora digital acompañan el proceso.</p><h2>Evaluación del curso</h2><p>Participación 20%; productos modulares 30%; bitácora 20%; trabajo final 30%. El pre-test y post-test permiten una medición diagnóstica comparativa.</p>'),0),

  ('hum-derechos-content','hum-derechos','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Aplicar el marco normativo de derechos y dignidad a situaciones habituales de atención en APS.</p><h2>Contenidos centrales</h2><ul><li>Ley N° 20.584 y Ley N° 21.372.</li><li>Dignidad, información, consentimiento, acompañamiento y deberes institucionales.</li><li>Análisis de casos y detección de brechas de buen trato.</li></ul><h2>Producto aplicado</h2><p>Lista de Chequeo de Derechos y Buen Trato para puntos de atención.</p>'),0),
  ('hum-comunicacion-content','hum-comunicacion','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Desarrollar habilidades relacionales para una atención clara, empática y segura.</p><h2>Contenidos centrales</h2><ul><li>Escucha activa, empatía y comunicación verbal y no verbal.</li><li>Relación de ayuda y contención emocional.</li><li>Comunicación de información difícil y verificación de comprensión.</li></ul><h2>Metodología y producto</h2><p>Role playing, escucha en tríadas y retroalimentación. El producto es una Guía de Comunicación Efectiva.</p>'),0),
  ('hum-experiencia-content','hum-experiencia','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Comprender la experiencia usuaria y convertir reclamos, observaciones y satisfacción en información útil para la mejora.</p><h2>Contenidos centrales</h2><ul><li>Calidad percibida y satisfacción.</li><li>Puntos de contacto y trayectorias de atención.</li><li>OIRS, reclamos y aprendizaje organizacional.</li></ul><h2>Metodología y producto</h2><p>Mapa de experiencia y análisis de reclamos para construir un Mapa de Experiencia Usuaria del establecimiento.</p>'),0),
  ('hum-conflictos-content','hum-conflictos','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Prevenir el escalamiento y responder de forma segura a conflictos, crisis y situaciones complejas.</p><h2>Contenidos centrales</h2><ul><li>Comunicación en crisis, límites y autocontrol.</li><li>Reconocimiento de emociones y clarificación de necesidades.</li><li>Técnicas de desescalamiento y solicitud oportuna de apoyo.</li></ul><h2>Metodología y producto</h2><p>Simulaciones e incidentes críticos para construir un Algoritmo de Desescalamiento.</p>'),0),
  ('hum-enfoques-content','hum-enfoques','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Incorporar enfoques transversales en la atención y reconocer barreras que producen exclusión o discriminación.</p><h2>Contenidos centrales</h2><ul><li>Género, interculturalidad, diversidad y no discriminación.</li><li>Discapacidad, accesibilidad y ajustes razonables.</li><li>Análisis interseccional de situaciones de atención.</li></ul><h2>Producto aplicado</h2><p>Pauta de Atención Inclusiva para observar y corregir barreras en los distintos puntos de contacto.</p>'),0),
  ('hum-humanizacion-content','hum-humanizacion','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Fortalecer prácticas de atención centrada en las personas y una cultura institucional de buen trato.</p><h2>Contenidos centrales</h2><ul><li>Dignidad, continuidad, entorno y acogida.</li><li>Necesidades, preferencias y trayectorias de cuidado.</li><li>Observación de prácticas y mejora continua.</li></ul><h2>Producto aplicado</h2><p>Pauta de Observación de Trato Humanizado. La bitácora registra incidentes críticos, compromisos y transferencia al puesto de trabajo.</p>'),0),
  ('hum-lsch-content','hum-lsch','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Fortalecer la atención respetuosa y la accesibilidad comunicacional para personas sordas.</p><h2>Contenidos centrales</h2><ul><li>Principios de interacción respetuosa y organización del entorno.</li><li>Contacto visual, turnos, apoyo escrito y visual, y verificación de comprensión.</li><li>Vocabulario funcional para recepción, identificación, dolor, síntomas, espera, indicaciones y derivación.</li></ul><h2>Criterio de calidad</h2><p>La guía y los recursos audiovisuales deben ser elaborados o validados con participación de un/a instructor/a certificado/a en LSCh. No se publicarán señas sin esa validación especializada.</p>'),0),
  ('hum-proyecto-content','hum-proyecto','rich_text',json_object('html','<h2>Laboratorio de Humanización APS</h2><p>Los equipos identifican una brecha concreta, comprenden la experiencia de usuarios y trabajadores, diseñan una mejora, la validan y definen un plan de implementación con indicadores.</p><h2>Metodología de Certificación en Humanización</h2><ul><li>Derechos y dignidad.</li><li>Comunicación y experiencia usuaria.</li><li>Inclusión y accesibilidad.</li><li>Gestión de situaciones complejas.</li><li>Atención centrada en la persona y mejora continua.</li></ul><p>La metodología institucional contempla niveles Inicial, En Desarrollo y Consolidado; no corresponde a una acreditación legal o certificación externa.</p><h2>Evaluación del diplomado</h2><p>Análisis de casos 15%; simulación 20%; bitácora y actividades asincrónicas 15%; post-test 10%; Proyecto de Mejora 40%. Logro global sugerido: 80%, nota mínima propuesta 5,5 y aprobación del proyecto.</p>'),0),

  ('d21-territorio-content','d21-territorio','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Reconocer el territorio y las bases históricas y socioculturales de la salud intercultural en Tarapacá.</p><h2>Contenidos centrales</h2><ul><li>Historia de Tarapacá y presencia actual de pueblos indígenas.</li><li>Pueblos Aymara, Quechua, Chango, Chipaya y otras culturas.</li><li>Cosmovisiones, vida comunitaria, sistemas de salud propios y medicina tradicional.</li></ul><h2>Metodología y producto</h2><p>Cartografía territorial, línea de tiempo, diálogo de saberes y análisis de mitos. Producto: mapa territorial y sociocultural.</p>'),0),
  ('d21-normativa-content','d21-normativa','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Traducir el marco normativo de la salud intercultural en ajustes institucionales concretos.</p><h2>Contenidos centrales</h2><ul><li>Derecho a la salud y pertinencia cultural.</li><li>Ley N° 20.584, Decreto N° 42 y Decreto N° 21.</li><li>Participación indígena, complementariedad y rol del Equipo de Gestión Intercultural.</li></ul><h2>Metodología y producto</h2><p>Análisis normativo aplicado, casos APS y lista de chequeo. Producto: Autodiagnóstico Institucional para la implementación del Decreto N° 21.</p>'),0),
  ('d21-maisfc-content','d21-maisfc','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Articular el MAISFC con los Modelos de Salud Intercultural y fortalecer el trabajo comunitario.</p><h2>Contenidos centrales</h2><ul><li>Vinculación MAISFC-MSI y complementariedad de conocimientos.</li><li>Comunicación, participación y diálogo con pueblos indígenas.</li><li>Metodologías participativas y sistematización de información territorial.</li></ul><h2>Metodología y producto</h2><p>Role playing, mapeo de actores, entrevistas y taller participativo. Producto: diagnóstico participativo y mapa de actores y redes.</p>'),0),
  ('d21-planificacion-content','d21-planificacion','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Diseñar un proceso factible de implementación o fortalecimiento de un Modelo de Salud Intercultural.</p><h2>Contenidos centrales</h2><ul><li>Planificación participativa y componentes de MSI.</li><li>Gestión institucional y atención con pertinencia cultural.</li><li>Seguimiento, evaluación participativa y mejora continua.</li></ul><h2>Producto final</h2><p>Plan de Trabajo territorializado con diagnóstico, aplicación del Decreto N° 21, participación, viabilidad, responsables, plazos e indicadores.</p><h2>Evaluación del curso</h2><p>Controles de tres cápsulas 15%; caso territorial 20%; prueba teórica 25%; Plan de Trabajo 30%; presentación práctica 10%. La aprobación requiere 100% de asistencia presencial, al menos 80% de asistencia sincrónica, nota mínima 5,5 y completar todas las actividades evaluadas.</p>'),0),

  ('gen-envejecimiento-content','gen-envejecimiento','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Analizar cómo las desigualdades acumuladas inciden en las trayectorias de envejecimiento y en la atención de salud.</p><h2>Contenidos centrales</h2><ul><li>Curso de vida, sexo, género, roles y estereotipos.</li><li>Determinantes sociales e interseccionalidad.</li><li>Derechos, MAIS, Convención Interamericana, Leyes N° 21.822 y N° 20.609.</li></ul><h2>Metodología y producto</h2><p>Mapa de desigualdades y análisis de trayectorias para construir un Mapa de Brechas de Género e Inequidades Interseccionales.</p>'),0),
  ('gen-salud-mental-content','gen-salud-mental','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Fortalecer el abordaje integral de salud mental y cuidados en personas mayores desde una perspectiva de género.</p><h2>Contenidos centrales</h2><ul><li>Depresión, ansiedad, duelo, soledad no deseada, cognición y riesgo suicida.</li><li>Consumo problemático, redes y factores de protección.</li><li>Feminización del envejecimiento, cuidados, masculinidades y Ley N° 21.331.</li></ul><h2>Metodología y producto</h2><p>Casos clínico-comunitarios e incidentes críticos para elaborar una pauta de análisis integral de salud mental y factores de riesgo y protección.</p>'),0),
  ('gen-derechos-content','gen-derechos','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Reconocer vulneraciones y activar respuestas respetuosas, no discriminatorias y articuladas en red.</p><h2>Contenidos centrales</h2><ul><li>Diversidad sexual y de género, sexualidad, consentimiento y autonomía.</li><li>Violencia, maltrato, negligencia y abandono.</li><li>Leyes N° 21.120 y N° 21.675, primera respuesta y activación de red.</li></ul><h2>Metodología y producto</h2><p>Juego de roles, análisis ético, mitos y simulación para construir una ruta de actuación y criterios de buen trato y no discriminación.</p>'),0),
  ('gen-casos-complejos-content','gen-casos-complejos','rich_text',json_object('html','<h2>Propósito del módulo</h2><p>Resolver interdisciplinariamente casos complejos y convertir el aprendizaje en mejoras institucionales.</p><h2>Contenidos centrales</h2><ul><li>Análisis multidimensional y gestión del cuidado.</li><li>Visita domiciliaria integral, flujos de derivación y red intersectorial.</li><li>Diseño, factibilidad, responsables e indicadores de mejoras locales.</li></ul><h2>Producto final</h2><p>Plan Local de Mejoras por CESFAM, revisado posteriormente en una asesoría virtual de 2 horas por establecimiento.</p><h2>Evaluación del curso principal</h2><p>Casos y actividades aplicadas 25%; productos autogestionados 20%; simulación 15%; post-test 15%; Plan Local 25%. Aprobación: mínimo 84% de logro, nota mínima 6,0 y 100% de asistencia presencial.</p>'),0),
  ('gen-cap-ley-content','gen-cap-ley','rich_text',json_object('html','<h2>Cápsula autogestionada independiente</h2><p>Trayecto de mínimo 13 horas con progresión modular, recursos descargables, actividades, evaluación por unidad y evaluación final.</p><h2>Contenidos</h2><ul><li>Violencia de género y laboral.</li><li>Relaciones de poder, clima laboral y salud mental.</li><li>Micromachismos, comunicación no violenta y estereotipos.</li><li>Protocolos locales y aplicación en equipos de salud.</li></ul><p>El recurso debe poder almacenarse y ejecutarse posteriormente en la plataforma del Servicio.</p>'),0),
  ('gen-cap-trans-content','gen-cap-trans','rich_text',json_object('html','<h2>Cápsula autogestionada independiente</h2><p>Trayecto de mínimo 13 horas con cuatro unidades breves, casos, recursos descargables, evaluación por unidad y evaluación final.</p><h2>Contenidos</h2><ul><li>Enfoque afirmativo y no patologizante.</li><li>Derechos humanos y curso de vida.</li><li>Evaluación biopsicosocial, barreras, comunicación y salud mental.</li><li>Salud sexual y reproductiva, coordinación en red y PAIG.</li></ul><p>El recurso debe poder almacenarse y ejecutarse posteriormente en la plataforma del Servicio.</p>'),0),
  ('gen-cap-masculino-content','gen-cap-masculino','rich_text',json_object('html','<h2>Cápsula autogestionada independiente</h2><p>Trayecto de mínimo 13 horas con cuatro unidades breves, autoevaluaciones, casos, recursos descargables y evaluación final.</p><h2>Contenidos</h2><ul><li>Mandatos de género y masculinidades.</li><li>Salud mental, manejo emocional y autocuidado.</li><li>Prevención de violencia y redes de apoyo.</li><li>Bienestar laboral y comunitario.</li></ul><p>El recurso debe poder almacenarse y ejecutarse posteriormente en la plataforma del Servicio.</p>'),0);

INSERT INTO evaluation_configs (lesson_id, course_slug, kind, instructions, passing_score, max_attempts, show_feedback, randomize_questions) VALUES
  ('metp-pretest','metodologias-participativas-nineces-juventudes','pretest','Evaluación diagnóstica sin ponderación. Permite establecer una línea base antes de iniciar el curso.',0,1,1,0),
  ('metp-producto-cartografia','metodologias-participativas-nineces-juventudes','control','Describe o adjunta en la respuesta la síntesis de tu cartografía crítica. Este producto forma parte de la evaluación modular.',70,3,1,0),
  ('metp-producto-relaciones','metodologias-participativas-nineces-juventudes','control','Presenta el mapa de relaciones generacionales construido para tu contexto de trabajo.',70,3,1,0),
  ('metp-producto-diagnostico','metodologias-participativas-nineces-juventudes','control','Presenta el diagnóstico participativo y explica cómo se recogieron y priorizaron las voces del territorio.',70,3,1,0),
  ('metp-producto-checklist','metodologias-participativas-nineces-juventudes','control','Aplica el checklist normativo a un caso o intervención de APS y registra los principales ajustes requeridos.',70,3,1,0),
  ('metp-posttest','metodologias-participativas-nineces-juventudes','posttest','Evaluación diagnóstica de cierre para comparar resultados con el pre-test.',0,1,1,0),
  ('metp-plan-final','metodologias-participativas-nineces-juventudes','final','Entrega el Plan de Acción Comunitaria APS. Ponderación propuesta: 30% de la evaluación total.',70,3,1,0),

  ('hum-pretest','diplomado-humanizacion-trato-usuario','pretest','Línea base de conocimientos y autopercepción. No pondera la nota final.',0,1,1,0),
  ('hum-caso','diplomado-humanizacion-trato-usuario','control','Analiza una situación de atención aplicando marco normativo, inclusión y experiencia usuaria. Ponderación propuesta: 15%.',80,3,1,0),
  ('hum-simulacion','diplomado-humanizacion-trato-usuario','control','Registra la actuación desarrollada en la simulación. Ponderación propuesta: 20%.',80,3,1,0),
  ('hum-bitacora','diplomado-humanizacion-trato-usuario','control','Selecciona una entrada o síntesis de tu bitácora que evidencie reflexión y transferencia. Ponderación propuesta: 15%.',80,3,1,0),
  ('hum-posttest','diplomado-humanizacion-trato-usuario','posttest','Evaluación conceptual de cierre. Ponderación propuesta: 10%.',80,2,1,0),
  ('hum-proyecto-final','diplomado-humanizacion-trato-usuario','final','Entrega el Proyecto de Mejora de la Humanización para el establecimiento. Ponderación propuesta: 40%.',80,3,1,0),

  ('d21-pretest','decreto-21-salud-intercultural','pretest','Evaluación diagnóstica de marco normativo, conceptos y autopercepción. No pondera la nota final.',0,1,1,0),
  ('d21-control-1','decreto-21-salud-intercultural','control','Control de aprendizaje de la primera cápsula asincrónica. Los tres controles representan en conjunto 15%.',70,3,1,0),
  ('d21-control-2','decreto-21-salud-intercultural','control','Control de aprendizaje de la segunda cápsula asincrónica. Los tres controles representan en conjunto 15%.',70,3,1,0),
  ('d21-prueba-teorica','decreto-21-salud-intercultural','control','Prueba teórica de marco normativo y cosmovisión. Ponderación propuesta: 25%.',70,3,1,1),
  ('d21-control-3','decreto-21-salud-intercultural','control','Control de aprendizaje de la tercera cápsula asincrónica. Los tres controles representan en conjunto 15%.',70,3,1,0),
  ('d21-caso','decreto-21-salud-intercultural','control','Resolución grupal de un caso territorial. Ponderación propuesta: 20%.',70,3,1,0),
  ('d21-posttest','decreto-21-salud-intercultural','posttest','Medición comparativa de cierre junto con la encuesta de satisfacción. No agrega ponderación independiente.',0,1,1,0),
  ('d21-plan-final','decreto-21-salud-intercultural','final','Entrega el Plan de Trabajo territorializado. Ponderación propuesta: 30%.',70,3,1,0),
  ('d21-presentacion','decreto-21-salud-intercultural','final','Presentación práctica del Plan. Ponderación propuesta: 10%.',70,3,1,0),

  ('gen-pretest','genero-personas-mayores','pretest','Pre-test diagnóstico y autoevaluación de prácticas. No pondera la nota final.',0,1,1,0),
  ('gen-casos','genero-personas-mayores','control','Análisis de casos y actividades aplicadas. Ponderación propuesta: 25%.',84,3,1,0),
  ('gen-productos','genero-personas-mayores','control','Producto del trabajo autogestionado. Ponderación propuesta: 20%.',84,3,1,0),
  ('gen-simulacion','genero-personas-mayores','control','Simulación o role playing para evaluar habilidades observables. Ponderación propuesta: 15%.',84,3,1,0),
  ('gen-posttest','genero-personas-mayores','posttest','Post-test aplicado. Ponderación propuesta: 15%.',84,2,1,0),
  ('gen-plan-final','genero-personas-mayores','final','Entrega el Plan Local de Mejoras por CESFAM. Ponderación propuesta: 25%.',84,3,1,0),
  ('gen-cap-ley-eval','genero-personas-mayores','final','Evaluación final de la cápsula autogestionada sobre Ley N° 21.675 y relaciones laborales.',84,3,1,0),
  ('gen-cap-trans-eval','genero-personas-mayores','final','Evaluación final de la cápsula autogestionada sobre abordaje integral de la salud trans.',84,3,1,0),
  ('gen-cap-masculino-eval','genero-personas-mayores','final','Evaluación final de la cápsula autogestionada sobre salud y bienestar masculino.',84,3,1,0);

INSERT INTO evaluation_questions (id, lesson_id, prompt, question_type, options_json, correct_json, feedback, rubric, points, sort_order) VALUES
  ('metp-q-pre-1','metp-pretest','¿Qué caracteriza una participación genuina?','single','["Adultos deciden.","Jóvenes son consultados.","Construcción compartida.","Ninguna de las anteriores."]','["Construcción compartida."]','La participación genuina supone construcción compartida y no sólo consulta.','',1,0),
  ('metp-q-cartografia','metp-producto-cartografia','Presenta la cartografía crítica desarrollada e identifica los principales activos, tensiones y desafíos juveniles del territorio.','text','[]','[]','','Se espera una lectura interseccional del territorio, incorporación de voces juveniles y una síntesis clara de activos y desafíos.',1,0),
  ('metp-q-relaciones','metp-producto-relaciones','Explica el Mapa de Relaciones Generacionales e identifica prácticas adultocéntricas y alternativas de participación significativa.','text','[]','[]','','Se espera reconocer relaciones de poder, actores relevantes y acciones concretas coherentes con la perspectiva generacional.',1,0),
  ('metp-q-diagnostico','metp-producto-diagnostico','Presenta el diagnóstico participativo y describe las técnicas utilizadas para escuchar, priorizar y sistematizar la información territorial.','text','[]','[]','','Se espera coherencia entre técnicas, participación, hallazgos y priorización del desafío.',1,0),
  ('metp-q-checklist','metp-producto-checklist','Aplica el Checklist Normativo APS a una intervención con niñeces o juventudes y registra brechas y ajustes recomendados.','text','[]','[]','','Se espera vincular derechos, participación y orientaciones técnicas con decisiones concretas de la práctica APS.',1,0),
  ('metp-q-post-1','metp-posttest','¿Qué caracteriza una participación genuina?','single','["Adultos deciden.","Jóvenes son consultados.","Construcción compartida.","Ninguna de las anteriores."]','["Construcción compartida."]','La participación genuina supone construcción compartida y no sólo consulta.','',1,0),
  ('metp-q-plan','metp-plan-final','Entrega o describe tu Plan de Acción Comunitaria APS, incluyendo territorio, población objetivo, diagnóstico participativo, metodología, cronograma e indicadores.','text','[]','[]','','Rúbrica: diagnóstico 20%; participación 25%; pertinencia 20%; viabilidad 20%; evaluación 15%.',1,0),

  ('hum-q-pre-1','hum-pretest','Una atención centrada en la persona se caracteriza principalmente por:','single','["Estandarizar toda interacción.","Priorizar sólo la eficiencia.","Incorporar necesidades, preferencias y contexto de la persona.","Evitar decisiones compartidas."]','["Incorporar necesidades, preferencias y contexto de la persona."]','La atención centrada en la persona incorpora necesidades, preferencias, contexto y decisiones compartidas.','',1,0),
  ('hum-q-caso','hum-caso','Analiza un caso de atención identificando derechos involucrados, experiencia de la persona usuaria, barreras de inclusión y oportunidades de mejora.','text','[]','[]','','Se espera aplicar marco normativo, atención centrada en la persona, accesibilidad y aprendizaje organizacional.',1,0),
  ('hum-q-simulacion','hum-simulacion','Describe la actuación realizada en la simulación de una situación compleja y fundamenta las decisiones comunicacionales adoptadas.','text','[]','[]','','Rúbrica: escucha activa; empatía y calidez; claridad; desescalamiento; inclusión. Cada criterio se observa en niveles Destacado, Adecuado, En desarrollo e Insuficiente.',1,0),
  ('hum-q-bitacora','hum-bitacora','Comparte una síntesis de tu bitácora: situación observada, experiencia de la persona usuaria, fortalezas, aspectos por mejorar, herramienta a aplicar y compromiso.','text','[]','[]','','Se espera reflexión crítica, uso de herramientas del diplomado y un compromiso concreto de transferencia.',1,0),
  ('hum-q-post-1','hum-posttest','Frente a una persona usuaria muy molesta, la primera respuesta comunicacional recomendable es:','single','["Interrumpir para controlar la conversación.","Reconocer la emoción y escuchar la necesidad.","Derivar sin explicar.","Elevar el tono para marcar límites."]','["Reconocer la emoción y escuchar la necesidad."]','La primera respuesta busca reconocer la emoción, escuchar y clarificar la necesidad sin escalar el conflicto.','',1,0),
  ('hum-q-post-2','hum-posttest','Una atención centrada en la persona se caracteriza principalmente por:','single','["Estandarizar toda interacción.","Priorizar sólo la eficiencia.","Incorporar necesidades, preferencias y contexto de la persona.","Evitar decisiones compartidas."]','["Incorporar necesidades, preferencias y contexto de la persona."]','La atención centrada en la persona integra preferencias, contexto y decisiones compartidas.','',1,1),
  ('hum-q-proyecto','hum-proyecto-final','Entrega o describe el Proyecto de Mejora de la Humanización de tu establecimiento, con diagnóstico, participación, intervención, indicadores y plan de implementación.','text','[]','[]','','Rúbrica: diagnóstico de la brecha 20%; experiencia usuaria y participación 20%; pertinencia, inclusión y derechos 20%; viabilidad 20%; indicadores, seguimiento y sostenibilidad 20%.',1,0),

  ('d21-q-pre','d21-pretest','Un establecimiento APS no cuenta con mecanismos regulares de participación de organizaciones indígenas. Desde el Decreto N° 21, ¿cuál es la respuesta más adecuada?','single','["Mantener el flujo y limitar la interculturalidad a actividades conmemorativas.","Derivar toda responsabilidad al facilitador intercultural.","Revisar participativamente el proceso, formalizar espacios de participación y definir ajustes pertinentes al territorio.","Aplicar un modelo estándar sin modificaciones locales."]','["Revisar participativamente el proceso, formalizar espacios de participación y definir ajustes pertinentes al territorio."]','La implementación requiere participación formal y ajustes institucionales pertinentes al territorio.','',1,0),
  ('d21-q-control-1','d21-control-1','Explica cómo las características históricas, socioculturales y sanitarias del territorio deben considerarse en la atención APS.','text','[]','[]','','Se espera reconocer pueblos y actores del territorio, cosmovisiones y sistemas de salud propios sin reducirlos a generalizaciones.',1,0),
  ('d21-q-control-2','d21-control-2','Selecciona una brecha institucional y explica qué componente del Decreto N° 21 orienta su abordaje.','text','[]','[]','','Se espera traducir el marco normativo en una acción institucional concreta, con participación y pertinencia cultural.',1,0),
  ('d21-q-teorica','d21-prueba-teorica','Explica la relación entre pertinencia cultural, participación indígena, complementariedad y rol del Equipo de Gestión Intercultural.','text','[]','[]','','Se espera integrar los conceptos centrales del Decreto N° 21 y aplicarlos al contexto de APS.',1,0),
  ('d21-q-control-3','d21-control-3','Describe cómo articularías MAISFC, diálogo de saberes y sistematización territorial en un proceso comunitario intercultural.','text','[]','[]','','Se espera coherencia entre modelo de atención, participación, comunicación y uso de información territorial.',1,0),
  ('d21-q-caso','d21-caso','Resuelve un caso territorial identificando actores, brechas, saberes presentes, decisiones institucionales y mecanismos de participación.','text','[]','[]','','Se espera aplicar enfoque intercultural, metodologías participativas y coordinación territorial.',1,0),
  ('d21-q-post','d21-posttest','Un establecimiento APS no cuenta con mecanismos regulares de participación de organizaciones indígenas. Desde el Decreto N° 21, ¿cuál es la respuesta más adecuada?','single','["Mantener el flujo y limitar la interculturalidad a actividades conmemorativas.","Derivar toda responsabilidad al facilitador intercultural.","Revisar participativamente el proceso, formalizar espacios de participación y definir ajustes pertinentes al territorio.","Aplicar un modelo estándar sin modificaciones locales."]','["Revisar participativamente el proceso, formalizar espacios de participación y definir ajustes pertinentes al territorio."]','La implementación requiere participación formal y ajustes institucionales pertinentes al territorio.','',1,0),
  ('d21-q-plan','d21-plan-final','Entrega o describe el Plan de Trabajo territorializado para implementar o fortalecer un Modelo de Salud Intercultural.','text','[]','[]','','Rúbrica: diagnóstico territorial e intercultural 20%; aplicación del Decreto N° 21 25%; participación y diálogo de saberes 20%; pertinencia y viabilidad 20%; seguimiento y evaluación participativa 15%.',1,0),
  ('d21-q-presentacion','d21-presentacion','Presenta la síntesis del Plan, justificando su pertinencia territorial, factibilidad, participación y mecanismos de seguimiento.','text','[]','[]','','Se espera comunicación clara, aplicación práctica del marco intercultural y respuesta fundamentada a la retroalimentación.',1,0),

  ('gen-q-pre','gen-pretest','Mujer de 72 años, cuidadora principal de su pareja dependiente, consulta por insomnio y dolor, refiere aislamiento y dificultades económicas. ¿Cuál es la respuesta más adecuada?','single','["Abordar exclusivamente el síntoma físico.","Explorar sobrecarga de cuidados, salud mental, redes, autonomía, posibles vulneraciones y barreras, acordando un plan integral.","Derivar automáticamente sin evaluación APS.","Recomendar que la familia resuelva la organización del cuidado."]','["Explorar sobrecarga de cuidados, salud mental, redes, autonomía, posibles vulneraciones y barreras, acordando un plan integral."]','La respuesta integra género, cuidados, salud mental, derechos y red.','',1,0),
  ('gen-q-casos','gen-casos','Analiza un caso de una persona mayor integrando género, interseccionalidad, salud mental, derechos, factores de riesgo y red disponible.','text','[]','[]','','Se espera una lectura multidimensional, identificación de brechas y una respuesta pertinente al contexto APS.',1,0),
  ('gen-q-productos','gen-productos','Presenta un producto modular aplicado a tu establecimiento y explica qué práctica, flujo o barrera busca mejorar.','text','[]','[]','','Se espera aplicación concreta de herramientas, pertinencia para APS y vínculo con una brecha verificable.',1,0),
  ('gen-q-simulacion','gen-simulacion','Describe la primera respuesta desarrollada en la simulación y la activación de red definida para el caso.','text','[]','[]','','Pauta: comunicación respetuosa y no discriminatoria; autonomía y consentimiento; pesquisa de salud mental, violencia o maltrato; factores de género e interseccionalidad; derivación y red pertinente.',1,0),
  ('gen-q-post','gen-posttest','Mujer de 72 años, cuidadora principal de su pareja dependiente, consulta por insomnio y dolor, refiere aislamiento y dificultades económicas. ¿Cuál es la respuesta más adecuada?','single','["Abordar exclusivamente el síntoma físico.","Explorar sobrecarga de cuidados, salud mental, redes, autonomía, posibles vulneraciones y barreras, acordando un plan integral.","Derivar automáticamente sin evaluación APS.","Recomendar que la familia resuelva la organización del cuidado."]','["Explorar sobrecarga de cuidados, salud mental, redes, autonomía, posibles vulneraciones y barreras, acordando un plan integral."]','La respuesta integra género, cuidados, salud mental, derechos y red.','',1,0),
  ('gen-q-plan','gen-plan-final','Entrega o describe el Plan Local de Mejoras por CESFAM con brecha priorizada, acciones, responsables, red, plazos e indicadores.','text','[]','[]','','Rúbrica: diagnóstico y brecha 20%; género e interseccionalidad 25%; pertinencia técnica y normativa 20%; viabilidad y articulación en red 20%; seguimiento y evaluación 15%.',1,0),
  ('gen-q-cap-ley','gen-cap-ley-eval','Analiza una situación de relaciones laborales identificando expresiones de violencia de género, relaciones de poder, efectos en el clima y acciones de prevención o respuesta.','text','[]','[]','','Se espera aplicar Ley N° 21.675, comunicación no violenta, protocolos locales y enfoque de género.',1,0),
  ('gen-q-cap-trans','gen-cap-trans-eval','Analiza un caso de atención de una persona trans desde un enfoque afirmativo, no patologizante y de derechos.','text','[]','[]','','Se espera integrar curso de vida, evaluación biopsicosocial, comunicación, salud mental, barreras y coordinación en red.',1,0),
  ('gen-q-cap-masculino','gen-cap-masculino-eval','Analiza cómo los mandatos de género pueden afectar la salud mental, el autocuidado y la búsqueda de ayuda de los hombres.','text','[]','[]','','Se espera relacionar masculinidades, manejo emocional, prevención de violencia, redes de apoyo y bienestar.',1,0);

INSERT INTO course_certificates (course_slug, enabled, display_name, hours, requirement, signer_name, signer_role, folio_prefix, updated_at) VALUES
  ('metodologias-participativas-nineces-juventudes',1,'Curso Especializado en Metodologías Participativas para la Acción Comunitaria en Salud con Niñeces y Juventudes',80,'course_approved','','','METP',CURRENT_TIMESTAMP),
  ('diplomado-humanizacion-trato-usuario',1,'Diplomado en Humanización, Trato Usuario y Calidez de la Atención en APS',120,'course_approved','','','HUM',CURRENT_TIMESTAMP),
  ('decreto-21-salud-intercultural',1,'Decreto 21: Nociones para Implementar Modelos de Salud Intercultural',60,'course_approved','','','D21',CURRENT_TIMESTAMP),
  ('genero-personas-mayores',1,'Enfoque de Género en la Atención Integral de Personas Mayores en APS',80,'course_approved','','','GEN',CURRENT_TIMESTAMP)
ON CONFLICT(course_slug) DO UPDATE SET
  enabled = excluded.enabled,
  display_name = excluded.display_name,
  hours = excluded.hours,
  requirement = excluded.requirement,
  folio_prefix = excluded.folio_prefix,
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO audit_log (id, actor_id, action, entity_type, entity_id, data_json) VALUES
  ('migration-0010-metp',NULL,'rectify_from_technical_proposal','course','metodologias-participativas-nineces-juventudes',json_object('source','PROPUESTA TÉCNICA Curso 1.docx','migration','0010_rectify_course_proposals.sql')),
  ('migration-0010-hum',NULL,'rectify_from_technical_proposal','course','diplomado-humanizacion-trato-usuario',json_object('source','PROPUESTA TÉCNICA Curso 2.docx','migration','0010_rectify_course_proposals.sql')),
  ('migration-0010-d21',NULL,'rectify_from_technical_proposal','course','decreto-21-salud-intercultural',json_object('source','PROPUESTA TÉCNICA Curso 3.docx','migration','0010_rectify_course_proposals.sql')),
  ('migration-0010-gen',NULL,'rectify_from_technical_proposal','course','genero-personas-mayores',json_object('source','PROPUESTA TÉCNICA Curso 4.docx','migration','0010_rectify_course_proposals.sql'));

PRAGMA optimize;
