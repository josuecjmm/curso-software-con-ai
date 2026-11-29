# 7. Modelo de cálculo (spec para la app)

Este documento traduce la investigación a **reglas programables**. Es la base para la app de la clase.

## Entradas

| Variable | Descripción | Unidad | Default |
|----------|-------------|--------|---------|
| `r` | Proporción de alimentación (`1 : r : r`) | — | 2 |
| `temp` | Temperatura ambiente | °C | 24 |
| `hidratacion` | agua / harina | % | 100 |
| `pct_integral` | % de harina integral o centeno | % | 0 |
| `madura` | ¿Tiene más de ~3 semanas y es estable? | bool | true |
| `de_nevera` | ¿Primer ciclo saliendo de la nevera? | bool | false |
| `k` | Factor de calibración personal | — | 1.0 |

## 1. Cantidades

Para una proporción `1 : h : a` y un total deseado `T` (gramos):

```
parte  = T / (1 + h + a)
mm     = parte
harina = parte × h
agua   = parte × a
```

Total deseado recomendado: `T = gramos_receta + 25` (colchón para el frasco y la reserva).

## 2. Tiempo al pico

### Idea del modelo

- Los microbios crecen de forma **exponencial**. Si diluyes la masa madre por un factor `D`,
  necesitan ~`log2(D)` “duplicaciones” para recuperar la misma densidad → el tiempo crece con
  el **logaritmo** de la dilución.
- La velocidad de fermentación se **duplica cada ~8 °C** (regla publicada en calculadoras de
  fermentación; equivale a un Q10 ≈ 2.4).

### Fórmula

```
D         = 1 + h + a                   # factor de dilución (1:2:2 → 5)
t_24      = 2 + 2.3 × log2(D)           # horas al pico a 24 °C
f_temp    = 2 ^ ((24 − temp) / 8)       # corrección por temperatura
f_harina  = 0.85 si pct_integral ≥ 20 sino 1.0
f_hidr    = 1.3  si hidratacion ≤ 65   sino 1.0
f_madurez = 1.3  si no madura           sino 1.0
extra     = 3 h  si de_nevera           sino 0

t_pico = (t_24 × f_temp × f_harina × f_hidr × f_madurez + extra) × k
```

`2` = fase de latencia aproximada (h); `2.3` = horas por “duplicación” a 24 °C. Ambos se ajustaron
para coincidir con los rangos publicados (1:1:1 ≈ 4–6 h, 1:2:2 ≈ 6–8 h, 1:5:5 ≈ 10–14 h a ~24 °C).

### Ventana de uso

```
inicio_ventana = hora_alimentacion + 0.75 × t_pico
pico           = hora_alimentacion + t_pico
fin_ventana    = pico + 1.5 h
```

## 3. Planificar hacia atrás

Entrada: `hora_objetivo`, `hora_actual`, `temp`.

```
horas_disponibles = hora_objetivo − hora_actual
para cada r en [1, 2, 3, 4, 5, 7, 10, 15, 20]:
    calcular t_pico(r)
elegir r tal que hora_objetivo caiga en la ventana de uso
    (0.75 × t_pico ≤ horas_disponibles ≤ t_pico + 1.5)
    y, entre los válidos, el que deje el pico más cerca de hora_objetivo
si ninguno sirve:
    horas < ventana de 1:1:1   → "no alcanza: sube temperatura o espera"
    horas > ventana de 1:20:20 → "alimenta más tarde o usa la nevera"
```

## 4. Calibración

```
k_nuevo = promedio( horas_reales_i / horas_modelo_i )   # de las últimas 3–5 mediciones
```

## Casos de prueba

| r | temp | Otros | t_pico esperado (h) |
|---|------|-------|--------------------|
| 1 | 24 | default | 5.6 |
| 2 | 24 | default | 7.3 |
| 5 | 24 | default | 10.0 |
| 5 | 22 | default | 11.8 |
| 2 | 18 | default | 12.3 |
| 1 | 28 | default | 4.0 |
| 2 | 24 | `pct_integral=30` | 6.2 |
| 2 | 24 | `k=1.16` | 8.5 |

## Limitaciones

- Es un **modelo empírico simplificado**, no un modelo científico validado. Las fuentes publicadas
  difieren entre sí en varias horas para la misma proporción y temperatura.
- No modela tipo de harina en detalle, sal, ni volumen del frasco.
- La calibración `k` es la forma correcta de corregirlo para cada masa madre.
