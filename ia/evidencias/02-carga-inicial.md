# Evidencia: carga inicial del CSV (HU-01)

Comando: `npm run load` (en `backend/`). Ejecutado dos veces seguidas el 2026-12-01 hacia las 16:44 CST.

## Primera ejecución
```

> backend@0.0.1 load
> ts-node -r tsconfig-paths/register src/load/load.cli.ts

[Nest] 37992  - 01/12/2026, 5:44:17 p.m.     LOG [LoadService] Carga finalizada: 120 filas, 108 productos nuevos, 2 duplicadas, 10 rechazadas

=== Resumen de la carga inicial ===
Archivo: <DIRECTORIO_PROYECTO>\data\productos.csv
Filas de datos en el CSV: 120

Esta ejecución:
┌───────────────────────────────┬────────┐
│ (index)                       │ Values │
├───────────────────────────────┼────────┤
│ Productos nuevos              │ 108    │
│ Ya existentes (sin cambios)   │ 0      │
│ Duplicadas (UpcCode repetido) │ 2      │
│ Rechazadas (datos inválidos)  │ 10     │
└───────────────────────────────┴────────┘
Totales en la base de datos:
┌─────────────────────────────────────┬────────┐
│ (index)                             │ Values │
├─────────────────────────────────────┼────────┤
│ Categorías                          │ 5      │
│ SubCategorías                       │ 17     │
│ Productos                           │ 108    │
│ Filas del CSV registradas (staging) │ 120    │
│ Usuarios                            │ 2      │
└─────────────────────────────────────┴────────┘
Filas no cargadas al catálogo (conservadas en product_import_rows):
┌─────────┬───────┬─────────────┬───────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ (index) │ línea │ estado      │ motivo                                                                                                │
├─────────┼───────┼─────────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 0       │ 11    │ 'DUPLICATE' │ 'UpcCode 731135748917 duplicado: ya se cargó desde la línea 10'                                       │
│ 1       │ 17    │ 'DUPLICATE' │ 'Fila idéntica a la línea 3'                                                                          │
│ 2       │ 32    │ 'REJECTED'  │ "UpcCode '10433218194' inválido: debe tener 12 dígitos numéricos"                                     │
│ 3       │ 39    │ 'REJECTED'  │ "UpcCode '4.24E+11' inválido: debe tener 12 dígitos numéricos"                                        │
│ 4       │ 45    │ 'REJECTED'  │ "UpcCode '32871O122691' inválido: debe tener 12 dígitos numéricos"                                    │
│ 5       │ 81    │ 'REJECTED'  │ "La SubCategoría 'LAC-LEC' no pertenece a la Categoría 'BEB'"                                         │
│ 6       │ 86    │ 'REJECTED'  │ 'CategoryCode es obligatorio'                                                                         │
│ 7       │ 91    │ 'REJECTED'  │ 'SubCategoryCode es obligatorio'                                                                      │
│ 8       │ 101   │ 'REJECTED'  │ "DateAdded '2026-02-30T10:00:00Z' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ" │
│ 9       │ 106   │ 'REJECTED'  │ "DateAdded '15/03/2026 10:00' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ"     │
│ 10      │ 111   │ 'REJECTED'  │ 'UpdatedDate es anterior a DateAdded'                                                                 │
│ 11      │ 116   │ 'REJECTED'  │ 'Cantidad de columnas inválida: 10 (se esperaban 9). Probable coma sin comillas en un campo.'         │
└─────────┴───────┴─────────────┴───────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

## Segunda ejecución (idempotencia: 0 productos nuevos y totales sin cambio)
```

> backend@0.0.1 load
> ts-node -r tsconfig-paths/register src/load/load.cli.ts

[Nest] 1820  - 01/12/2026, 5:44:30 p.m.     LOG [LoadService] Carga finalizada: 120 filas, 0 productos nuevos, 2 duplicadas, 10 rechazadas

=== Resumen de la carga inicial ===
Archivo: <DIRECTORIO_PROYECTO>\data\productos.csv
Filas de datos en el CSV: 120

Esta ejecución:
┌───────────────────────────────┬────────┐
│ (index)                       │ Values │
├───────────────────────────────┼────────┤
│ Productos nuevos              │ 0      │
│ Ya existentes (sin cambios)   │ 108    │
│ Duplicadas (UpcCode repetido) │ 2      │
│ Rechazadas (datos inválidos)  │ 10     │
└───────────────────────────────┴────────┘
Totales en la base de datos:
┌─────────────────────────────────────┬────────┐
│ (index)                             │ Values │
├─────────────────────────────────────┼────────┤
│ Categorías                          │ 5      │
│ SubCategorías                       │ 17     │
│ Productos                           │ 108    │
│ Filas del CSV registradas (staging) │ 120    │
│ Usuarios                            │ 2      │
└─────────────────────────────────────┴────────┘
Filas no cargadas al catálogo (conservadas en product_import_rows):
┌─────────┬───────┬─────────────┬───────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ (index) │ línea │ estado      │ motivo                                                                                                │
├─────────┼───────┼─────────────┼───────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ 0       │ 11    │ 'DUPLICATE' │ 'UpcCode 731135748917 duplicado: ya se cargó desde la línea 10'                                       │
│ 1       │ 17    │ 'DUPLICATE' │ 'Fila idéntica a la línea 3'                                                                          │
│ 2       │ 32    │ 'REJECTED'  │ "UpcCode '10433218194' inválido: debe tener 12 dígitos numéricos"                                     │
│ 3       │ 39    │ 'REJECTED'  │ "UpcCode '4.24E+11' inválido: debe tener 12 dígitos numéricos"                                        │
│ 4       │ 45    │ 'REJECTED'  │ "UpcCode '32871O122691' inválido: debe tener 12 dígitos numéricos"                                    │
│ 5       │ 81    │ 'REJECTED'  │ "La SubCategoría 'LAC-LEC' no pertenece a la Categoría 'BEB'"                                         │
│ 6       │ 86    │ 'REJECTED'  │ 'CategoryCode es obligatorio'                                                                         │
│ 7       │ 91    │ 'REJECTED'  │ 'SubCategoryCode es obligatorio'                                                                      │
│ 8       │ 101   │ 'REJECTED'  │ "DateAdded '2026-02-30T10:00:00Z' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ" │
│ 9       │ 106   │ 'REJECTED'  │ "DateAdded '15/03/2026 10:00' inválida: se espera una fecha real en formato YYYY-MM-DDTHH:mm:ssZ"     │
│ 10      │ 111   │ 'REJECTED'  │ 'UpdatedDate es anterior a DateAdded'                                                                 │
│ 11      │ 116   │ 'REJECTED'  │ 'Cantidad de columnas inválida: 10 (se esperaban 9). Probable coma sin comillas en un campo.'         │
└─────────┴───────┴─────────────┴───────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

## Verificaciones en la BD
```
 id |     upc      |           upc_description            | category_code | subcategory_code | source_id 
----+--------------+--------------------------------------+---------------+------------------+-----------
 53 | 779694383828 | Bebida Energizante 250ml Pack 6      | BEB           | BEB-ENE          |        50
 87 | 641395376723 | Té Helado Limón 500ml                | BEB           | BEB-JUG          |        50
 21 | 010433218194 | Agua Mineral 1.5L                    | BEB           | BEB-AGU          |       102
 48 | 863794026546 | Pan Integral 600g                    | PAN           | PAN-MOL          |       107
 56 | 235116155942 | Yogur Bebible Fresa 1L               | LAC           | LAC-YOG          |       108
 61 | 310341316471 | Galletas de Avena, Pasas y Miel 300g | SNK           | SNK-GAL          |       109
 66 | 525534192835 | Agua "Premium" Alcalina 600ml        | BEB           | BEB-AGU          |       110
 70 | 276483503059 |                                      | SNK           | SNK-NUE          |       111
(8 rows)

  status   | count 
-----------+-------
 LOADED    |   108
 DUPLICATE |     2
 REJECTED  |    10
(3 rows)

       username       |  role   | hash_prefix 
----------------------+---------+-------------
 admin@prueba.local   | admin   | $2b$10$
 manager@prueba.local | manager | $2b$10$
(2 rows)

 categoria | subcategorias | productos 
-----------+---------------+-----------
 BEB       |             4 |        37
 LAC       |             3 |        28
 LIM       |             3 |        14
 PAN       |             3 |        11
 SNK       |             4 |        18
(5 rows)

```
