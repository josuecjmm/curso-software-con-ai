// Pruebas de la API: Playwright hace requests HTTP directo al backend (sin navegador)
// y revisa el código de estado y el JSON de la respuesta.
import { type APIRequestContext, expect, test } from "@playwright/test";
import { ERROR_MESSAGES, HTTP_STATUS } from "mis-tareas-backend/constants/http.ts";
import type { ErrorRespuesta, Salud, Tarea, Usuario } from "mis-tareas-backend/types/api.types.ts";
import {
  EMAIL_DE_ANA,
  emailUnico,
  ETIQUETAS_DE_EJEMPLO,
  HECHA_DE_ANA,
  ID_INEXISTENTE,
  PENDIENTES_DE_EJEMPLO,
  tituloUnico,
  USUARIOS_DE_EJEMPLO,
} from "./constantes.ts";

test.describe("API de Mis Tareas", () => {
  test("GET /api/salud responde que está vivo", async ({ request }) => {
    const respuesta = await request.get("/api/salud");
    expect(respuesta.status()).toBe(HTTP_STATUS.OK);
    const salud: Salud = await respuesta.json();
    expect(salud.ok).toBe(true);
  });

  test("GET /api/usuarios devuelve los usuarios de ejemplo", async ({ request }) => {
    const respuesta = await request.get("/api/usuarios");
    expect(respuesta.ok()).toBeTruthy();
    const usuarios: Usuario[] = await respuesta.json();
    // Otras pruebas crean usuarios (y no se pueden borrar), así que solo revisamos los dos primeros.
    expect(usuarios.slice(0, 2)).toEqual([
      { id: USUARIOS_DE_EJEMPLO.ana, nombre: "Ana", apellido: null, email: EMAIL_DE_ANA },
      { id: USUARIOS_DE_EJEMPLO.luis, nombre: "Luis", apellido: null, email: "luis@ejemplo.com" },
    ]);
  });

  test.describe("POST /api/usuarios crea usuarios", () => {
    test("responde 201 con el usuario y aparece en GET /api/usuarios", async ({ request }) => {
      const email = emailUnico("marta");
      const respuesta = await request.post("/api/usuarios", { data: { nombre: "Marta", apellido: "Gómez", email } });
      expect(respuesta.status()).toBe(HTTP_STATUS.CREATED);
      const usuario: Usuario = await respuesta.json();
      expect(usuario).toEqual({ id: expect.any(Number), nombre: "Marta", apellido: "Gómez", email });

      const usuarios: Usuario[] = await (await request.get("/api/usuarios")).json();
      expect(usuarios).toContainEqual(usuario);
      expect(usuarios.at(-1)).toEqual(usuario); // ordenados por id: el nuevo va al final
    });

    test("el apellido es opcional y queda en null", async ({ request }) => {
      for (const apellido of [undefined, null, "", "   "]) {
        const respuesta = await request.post("/api/usuarios", { data: { nombre: "Solo nombre", apellido, email: emailUnico("solo") } });
        expect(respuesta.status()).toBe(HTTP_STATUS.CREATED);
        const usuario: Usuario = await respuesta.json();
        expect(usuario.apellido).toBeNull();
      }
    });

    test("limpia espacios y guarda el email en minúsculas", async ({ request }) => {
      const email = emailUnico("pedro");
      const respuesta = await request.post("/api/usuarios", {
        data: { nombre: "  Pedro  ", apellido: "  Ruiz ", email: `  ${email.toUpperCase()} ` },
      });
      expect(respuesta.status()).toBe(HTTP_STATUS.CREATED);
      const usuario: Usuario = await respuesta.json();
      expect(usuario).toMatchObject({ nombre: "Pedro", apellido: "Ruiz", email });
    });

    test("un email repetido responde 409 (aunque cambien las mayúsculas)", async ({ request }) => {
      for (const email of [EMAIL_DE_ANA, EMAIL_DE_ANA.toUpperCase()]) {
        const respuesta = await request.post("/api/usuarios", { data: { nombre: "Otra Ana", email } });
        expect(respuesta.status()).toBe(HTTP_STATUS.CONFLICT);
        const cuerpo: ErrorRespuesta = await respuesta.json();
        expect(cuerpo.error).toBe(ERROR_MESSAGES.EMAIL_REPETIDO);
      }
    });

    test("un usuario nuevo empieza sin tareas y se le pueden crear", async ({ request }) => {
      const usuario: Usuario = await (
        await request.post("/api/usuarios", { data: { nombre: "Con tareas", email: emailUnico("tareas") } })
      ).json();
      const vacia: Tarea[] = await (await request.get("/api/tareas", { params: { usuarioId: usuario.id } })).json();
      expect(vacia).toEqual([]);

      const creada = await request.post("/api/tareas", { data: { usuarioId: usuario.id, titulo: "Primera tarea" } });
      expect(creada.status()).toBe(HTTP_STATUS.CREATED);
      const tarea: Tarea = await creada.json();
      try {
        const lista: Tarea[] = await (await request.get("/api/tareas", { params: { usuarioId: usuario.id } })).json();
        expect(lista).toEqual([tarea]);
      } finally {
        await request.delete(`/api/tareas/${tarea.id}`); // otras pruebas esperan solo tareas de Ana y Luis
      }
    });

    test.describe("validaciones: rechaza datos malos con 400", () => {
      const casos = [
        { nombre: "cuerpo que no es objeto", datos: ["Marta"], error: ERROR_MESSAGES.CUERPO_INVALIDO },
        { nombre: "sin nombre", datos: { email: "x@prueba.com" }, error: ERROR_MESSAGES.NOMBRE_OBLIGATORIO },
        { nombre: "nombre vacío", datos: { nombre: "   ", email: "x@prueba.com" }, error: ERROR_MESSAGES.NOMBRE_OBLIGATORIO },
        { nombre: "nombre muy largo", datos: { nombre: "x".repeat(61), email: "x@prueba.com" }, error: ERROR_MESSAGES.NOMBRE_MUY_LARGO },
        { nombre: "apellido que no es texto", datos: { nombre: "Marta", apellido: 7, email: "x@prueba.com" }, error: ERROR_MESSAGES.APELLIDO_INVALIDO },
        { nombre: "apellido muy largo", datos: { nombre: "Marta", apellido: "x".repeat(61), email: "x@prueba.com" }, error: ERROR_MESSAGES.APELLIDO_INVALIDO },
        { nombre: "sin email", datos: { nombre: "Marta" }, error: ERROR_MESSAGES.EMAIL_INVALIDO },
        { nombre: "email sin @", datos: { nombre: "Marta", email: "marta.ejemplo.com" }, error: ERROR_MESSAGES.EMAIL_INVALIDO },
        { nombre: "email sin dominio", datos: { nombre: "Marta", email: "marta@" }, error: ERROR_MESSAGES.EMAIL_INVALIDO },
        { nombre: "email con espacios", datos: { nombre: "Marta", email: "mar ta@ejemplo.com" }, error: ERROR_MESSAGES.EMAIL_INVALIDO },
      ];

      for (const caso of casos) {
        test(caso.nombre, async ({ request }) => {
          const antes: Usuario[] = await (await request.get("/api/usuarios")).json();
          const respuesta = await request.post("/api/usuarios", { data: caso.datos });
          expect(respuesta.status()).toBe(HTTP_STATUS.BAD_REQUEST);
          const cuerpo: ErrorRespuesta = await respuesta.json();
          expect(cuerpo.error).toBe(caso.error);
          const despues: Usuario[] = await (await request.get("/api/usuarios")).json();
          expect(despues).toHaveLength(antes.length); // no se guardó nada
        });
      }
    });
  });

  test("GET /api/tareas trae solo las tareas de ese usuario, con sus etiquetas", async ({ request }) => {
    const respuesta = await request.get("/api/tareas", { params: { usuarioId: USUARIOS_DE_EJEMPLO.luis } });
    const tareas: Tarea[] = await respuesta.json();

    expect(tareas.every((tarea) => tarea.usuarioId === USUARIOS_DE_EJEMPLO.luis)).toBe(true);
    const internet = tareas.find((tarea) => tarea.titulo === "Pagar el internet");
    expect(internet?.etiquetas.map((etiqueta) => etiqueta.nombre).sort()).toEqual(["casa", "urgente"]);
  });

  test.describe("GET /api/tareas sin usuarioId trae las tareas de todos", () => {
    const pedirTareas = async (
      request: APIRequestContext,
      usuarioId?: number,
    ): Promise<Tarea[]> => {
      const respuesta = await request.get("/api/tareas", usuarioId === undefined ? {} : { params: { usuarioId } });
      expect(respuesta.status()).toBe(HTTP_STATUS.OK);
      return respuesta.json();
    };

    test("responde 200 con tareas de Ana y de Luis", async ({ request }) => {
      const tareas = await pedirTareas(request);
      expect(Array.isArray(tareas)).toBe(true);
      const duenos = new Set(tareas.map((tarea) => tarea.usuarioId));
      expect(duenos.has(USUARIOS_DE_EJEMPLO.ana)).toBe(true);
      expect(duenos.has(USUARIOS_DE_EJEMPLO.luis)).toBe(true);
    });

    test("es la unión de las tareas de cada usuario, sin repetidas", async ({ request }) => {
      const todas = await pedirTareas(request);
      const deAna = await pedirTareas(request, USUARIOS_DE_EJEMPLO.ana);
      const deLuis = await pedirTareas(request, USUARIOS_DE_EJEMPLO.luis);

      const idsTodas = todas.map((tarea) => tarea.id);
      expect(new Set(idsTodas).size).toBe(idsTodas.length);
      const idsUnion = [...deAna, ...deLuis].map((tarea) => tarea.id);
      expect([...idsTodas].sort((a, b) => a - b)).toEqual(idsUnion.sort((a, b) => a - b));
    });

    test("vienen ordenadas por id, la más nueva primero", async ({ request }) => {
      const ids = (await pedirTareas(request)).map((tarea) => tarea.id);
      for (let i = 1; i < ids.length; i++) {
        expect(ids[i - 1]).toBeGreaterThan(ids[i]);
      }
    });

    test("cada tarea tiene la forma correcta e incluye sus etiquetas", async ({ request }) => {
      const tareas = await pedirTareas(request);
      for (const tarea of tareas) {
        expect(typeof tarea.id).toBe("number");
        expect(typeof tarea.usuarioId).toBe("number");
        expect(typeof tarea.titulo).toBe("string");
        expect(typeof tarea.hecha).toBe("boolean");
        expect(typeof tarea.prioridad).toBe("string");
        expect(typeof tarea.creadaEn).toBe("string");
        expect(Array.isArray(tarea.etiquetas)).toBe(true);
      }
      const internet = tareas.find((tarea) => tarea.titulo === "Pagar el internet");
      expect(internet?.usuarioId).toBe(USUARIOS_DE_EJEMPLO.luis);
      expect(internet?.etiquetas.map((etiqueta) => etiqueta.nombre).sort()).toEqual(["casa", "urgente"]);
    });

    test("una tarea recién creada aparece primero", async ({ request }) => {
      const creada = await request.post("/api/tareas", {
        data: { usuarioId: USUARIOS_DE_EJEMPLO.luis, titulo: "Tarea nueva para la lista general", etiquetas: [ETIQUETAS_DE_EJEMPLO.estudio] },
      });
      expect(creada.status()).toBe(HTTP_STATUS.CREATED);
      const tarea: Tarea = await creada.json();
      try {
        const tareas = await pedirTareas(request);
        expect(tareas[0]).toEqual(tarea);
      } finally {
        await request.delete(`/api/tareas/${tarea.id}`);
      }
    });

    test("un usuario sin tareas da 200 con lista vacía", async ({ request }) => {
      expect(await pedirTareas(request, ID_INEXISTENTE)).toEqual([]);
    });

    test.describe("usuarioId inválido responde 400", () => {
      for (const valor of ["abc", "0", "-1", "1.5", ""]) {
        test(`usuarioId=${JSON.stringify(valor)}`, async ({ request }) => {
          const respuesta = await request.get(`/api/tareas?usuarioId=${encodeURIComponent(valor)}`);
          expect(respuesta.status()).toBe(HTTP_STATUS.BAD_REQUEST);
          const cuerpo: ErrorRespuesta = await respuesta.json();
          expect(cuerpo.error).toBe(ERROR_MESSAGES.USUARIO_ID_INVALIDO);
        });
      }
    });
  });

  test("ciclo completo: crear → leer → actualizar → borrar (CRUD)", async ({ request }) => {
    const titulo = tituloUnico("Tarea de prueba");
    // CREATE
    const creada = await request.post("/api/tareas", {
      data: {
        usuarioId: USUARIOS_DE_EJEMPLO.ana,
        titulo,
        prioridad: "alta",
        etiquetas: [ETIQUETAS_DE_EJEMPLO.trabajo],
      },
    });
    expect(creada.status()).toBe(HTTP_STATUS.CREATED);
    const tarea: Tarea = await creada.json();
    expect(tarea).toMatchObject({ titulo, hecha: false, prioridad: "alta", usuarioId: USUARIOS_DE_EJEMPLO.ana });
    expect(tarea.etiquetas).toEqual([{ id: ETIQUETAS_DE_EJEMPLO.trabajo, nombre: "trabajo", color: "#64b5f6" }]);

    // READ
    const leida = await request.get(`/api/tareas/${tarea.id}`);
    const tareaLeida: Tarea = await leida.json();
    expect(tareaLeida.titulo).toBe(titulo);

    // UPDATE (PUT manda la tarea completa)
    const actualizada = await request.put(`/api/tareas/${tarea.id}`, {
      data: { titulo, hecha: true, prioridad: "alta", etiquetas: [ETIQUETAS_DE_EJEMPLO.trabajo] },
    });
    expect(actualizada.status()).toBe(HTTP_STATUS.OK);
    const tareaHecha: Tarea = await actualizada.json();
    expect(tareaHecha.hecha).toBe(true);

    // DELETE
    const borrada = await request.delete(`/api/tareas/${tarea.id}`);
    expect(borrada.status()).toBe(HTTP_STATUS.NO_CONTENT);

    // Ya no existe
    const otraVez = await request.get(`/api/tareas/${tarea.id}`);
    expect(otraVez.status()).toBe(HTTP_STATUS.NOT_FOUND);
  });

  test.describe("validaciones: la API rechaza datos malos con 400", () => {
    const casos = [
      { nombre: "título vacío", datos: { usuarioId: 1, titulo: "   " }, error: ERROR_MESSAGES.TITULO_OBLIGATORIO },
      { nombre: "título muy largo", datos: { usuarioId: 1, titulo: "x".repeat(121) }, error: ERROR_MESSAGES.TITULO_MUY_LARGO },
      { nombre: "prioridad inválida", datos: { usuarioId: 1, titulo: "Hola", prioridad: "urgentísima" }, error: ERROR_MESSAGES.PRIORIDAD_INVALIDA },
      { nombre: "usuario que no existe", datos: { usuarioId: 999, titulo: "Hola" }, error: ERROR_MESSAGES.USUARIO_NO_EXISTE },
      { nombre: "etiqueta que no existe", datos: { usuarioId: 1, titulo: "Hola", etiquetas: [999] }, error: ERROR_MESSAGES.ETIQUETA_NO_EXISTE },
      { nombre: "hecha que no es booleano (PUT)", datos: { titulo: "Hola", hecha: "sí", prioridad: "media", etiquetas: [] }, error: ERROR_MESSAGES.HECHA_INVALIDA, put: true },
      { nombre: "PUT sin la tarea completa", datos: { hecha: true }, error: ERROR_MESSAGES.TITULO_OBLIGATORIO, put: true },
    ];

    for (const caso of casos) {
      test(caso.nombre, async ({ request }) => {
        const respuesta = caso.put
          ? await request.put("/api/tareas/1", { data: caso.datos })
          : await request.post("/api/tareas", { data: caso.datos });
        expect(respuesta.status()).toBe(HTTP_STATUS.BAD_REQUEST);
        const cuerpo: ErrorRespuesta = await respuesta.json();
        expect(cuerpo.error).toBe(caso.error);
      });
    }
  });

  test("PUT reemplaza las etiquetas de la tarea", async ({ request }) => {
    const titulo = tituloUnico("Cambiar etiquetas");
    const creada: Tarea = await (
      await request.post("/api/tareas", {
        data: { usuarioId: USUARIOS_DE_EJEMPLO.ana, titulo, etiquetas: [ETIQUETAS_DE_EJEMPLO.casa] },
      })
    ).json();

    const respuesta = await request.put(`/api/tareas/${creada.id}`, {
      data: { titulo, hecha: false, prioridad: "media", etiquetas: [ETIQUETAS_DE_EJEMPLO.estudio, ETIQUETAS_DE_EJEMPLO.urgente] },
    });
    const actualizada: Tarea = await respuesta.json();
    expect(actualizada.etiquetas.map((etiqueta) => etiqueta.nombre).sort()).toEqual(["estudio", "urgente"]);
    await request.delete(`/api/tareas/${creada.id}`);
  });

  test.describe("POST /api/tareas no repite una tarea pendiente del mismo usuario", () => {
    /**
     * Cuántas tareas tiene un usuario.
     * @param request - Cliente HTTP de Playwright.
     * @param usuarioId - El usuario.
     */
    async function contarTareas(request: APIRequestContext, usuarioId: number): Promise<number> {
      const tareas: Tarea[] = await (await request.get("/api/tareas", { params: { usuarioId } })).json();
      return tareas.length;
    }

    const repetidos = [
      { nombre: "el mismo título", titulo: PENDIENTES_DE_EJEMPLO.ana },
      { nombre: "otras mayúsculas", titulo: PENDIENTES_DE_EJEMPLO.ana.toUpperCase() },
      { nombre: "espacios al inicio, al final y en medio", titulo: `  ${PENDIENTES_DE_EJEMPLO.ana.replace(" ", "   ")} ` },
      { nombre: "sin el acento", titulo: PENDIENTES_DE_EJEMPLO.anaConAcento.normalize("NFD").replace(/[\u0300-\u036f]/g, "") },
    ];
    for (const caso of repetidos) {
      test(`responde 409 y no la guarda: ${caso.nombre}`, async ({ request }) => {
        const antes = await contarTareas(request, USUARIOS_DE_EJEMPLO.ana);
        const respuesta = await request.post("/api/tareas", { data: { usuarioId: USUARIOS_DE_EJEMPLO.ana, titulo: caso.titulo } });
        expect(respuesta.status()).toBe(HTTP_STATUS.CONFLICT);
        const cuerpo: ErrorRespuesta = await respuesta.json();
        expect(cuerpo.error).toBe(ERROR_MESSAGES.TAREA_REPETIDA);
        expect(await contarTareas(request, USUARIOS_DE_EJEMPLO.ana)).toBe(antes);
      });
    }

    const permitidos = [
      { nombre: "el de una tarea hecha", titulo: HECHA_DE_ANA },
      { nombre: "el de una pendiente de otro usuario", titulo: PENDIENTES_DE_EJEMPLO.luis },
      { nombre: "uno que solo empieza igual", titulo: `${PENDIENTES_DE_EJEMPLO.ana} avanzado` },
    ];
    for (const caso of permitidos) {
      test(`responde 201 con ${caso.nombre}`, async ({ request }) => {
        const respuesta = await request.post("/api/tareas", { data: { usuarioId: USUARIOS_DE_EJEMPLO.ana, titulo: caso.titulo } });
        expect(respuesta.status()).toBe(HTTP_STATUS.CREATED);
        const tarea: Tarea = await respuesta.json();
        expect(tarea.titulo).toBe(caso.titulo);
        await request.delete(`/api/tareas/${tarea.id}`);
      });
    }

    test("al marcar la tarea como hecha, ya se puede volver a agregar", async ({ request }) => {
      const titulo = tituloUnico("Regar las plantas");
      const datos = { usuarioId: USUARIOS_DE_EJEMPLO.ana, titulo };
      const primera: Tarea = await (await request.post("/api/tareas", { data: datos })).json();
      expect((await request.post("/api/tareas", { data: datos })).status()).toBe(HTTP_STATUS.CONFLICT);

      await request.put(`/api/tareas/${primera.id}`, { data: { titulo, hecha: true, prioridad: primera.prioridad, etiquetas: [] } });
      const segunda = await request.post("/api/tareas", { data: datos });
      expect(segunda.status()).toBe(HTTP_STATUS.CREATED);
      const tareaSegunda: Tarea = await segunda.json();
      await request.delete(`/api/tareas/${primera.id}`);
      await request.delete(`/api/tareas/${tareaSegunda.id}`);
    });
  });

  test("si falla una etiqueta, no se guarda nada (transacción)", async ({ request }) => {
    const parametros = { usuarioId: USUARIOS_DE_EJEMPLO.ana };
    const antes: Tarea[] = await (await request.get("/api/tareas", { params: parametros })).json();
    await request.post("/api/tareas", {
      data: { usuarioId: USUARIOS_DE_EJEMPLO.ana, titulo: "A medias", etiquetas: [ETIQUETAS_DE_EJEMPLO.casa, 999] },
    });
    const despues: Tarea[] = await (await request.get("/api/tareas", { params: parametros })).json();
    expect(despues).toHaveLength(antes.length);
  });

  test("una tarea que no existe da 404", async ({ request }) => {
    expect((await request.get(`/api/tareas/${ID_INEXISTENTE}`)).status()).toBe(HTTP_STATUS.NOT_FOUND);
    expect((await request.delete(`/api/tareas/${ID_INEXISTENTE}`)).status()).toBe(HTTP_STATUS.NOT_FOUND);
  });

  test("una ruta que no existe responde 404 en JSON", async ({ request }) => {
    const respuesta = await request.get("/api/no-existe");
    expect(respuesta.status()).toBe(HTTP_STATUS.NOT_FOUND);
    const cuerpo: ErrorRespuesta = await respuesta.json();
    expect(cuerpo.error).toBe(ERROR_MESSAGES.RUTA_NO_EXISTE);
  });
});
