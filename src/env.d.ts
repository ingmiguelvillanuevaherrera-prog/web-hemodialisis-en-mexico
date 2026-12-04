declare namespace App {
  interface Locals {
    /** Quién entró al panel /admin (lo llena src/middleware.ts después de validar Cloudflare Access). */
    admin?: { correo: string; modoLocal: boolean };
  }
}
