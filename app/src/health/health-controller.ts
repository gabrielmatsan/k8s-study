import Elysia from "elysia";

export const healthController = new Elysia({
  prefix: "/app-health",
})
  .get("healthz", async ({ set }) => {
    console.log('Verificando saúde da aplicação...');
    set.status = 200
    return 'OK'
  })
  .get("readyz", async ({ set }) => {
    console.log('Verificando se a aplicação está pronta...');
    set.status = 200
    return 'OK'
  })