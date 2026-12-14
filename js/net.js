/**
 * Sem internet: o que precisa dela avisa com a mesma mensagem, em vez de
 * falhar com um erro do navegador. Editar em Local e executar não passam por aqui.
 */
import { toast } from "./dom.js";

export const NO_INTERNET = "Sem conexão com a internet. Confira o Wi-Fi ou os dados móveis e tente de novo.";

/** O aparelho sabe que está sem rede. (`true` em onLine não garante que há internet.) */
export const isOffline = () => globalThis.navigator?.onLine === false;

/** Avisa e devolve `true` quando não dá para continuar. */
export function stopOffline() {
  if (isOffline()) toast(NO_INTERNET, "error");
  return isOffline();
}

/** `fetch` que, sem chegar ao servidor, explica o que houve em português. */
export async function netFetch(url, options) {
  try {
    return await fetch(url, options);
  } catch (cause) {
    if (cause?.name === "AbortError") throw cause;
    const error = new Error(
      isOffline() ? NO_INTERNET : `Não foi possível chegar a ${new URL(url, location.href).host}. Confira a internet e tente de novo.`,
    );
    error.offline = true;
    error.cause = cause;
    throw error;
  }
}
