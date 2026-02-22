import { Elysia } from "elysia";
import { healthController } from "./health/health-controller";

const app = new Elysia()
  .get("/", () => {
    return {
      message: "Hello Elysia",
      status: 200
    }
  })
  .get("/health", () => {
    return {
      message: "OK",
      status: 200
    }
  })
  .get("/oi", () => {
    return {
      //
      message: "Oi",
      status: 200
    }
  })
  .get("/version", () => {
    return {
      message: "Version 1.0.0",
      status: 200
    }
  })
  .get("/haha", () => {
    return {
      message: "Haha",
      status: 200
    }
  })
  .get("/env", () => {
    console.log(process.env.NODE_ENV);
    console.log('teste');
    return {
      message: process.env.NODE_ENV,
      status: 200
    }
  })
  .get("/env2", () => {
    console.log(process.env.APP_NAME);
    console.log('teste');
    return {
      message: `${process.env.APP_NAME} - ${process.env.API_KEY}`,
      status: 200
    }
  })


app.use(healthController)


export type App = typeof app;

app.listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);

