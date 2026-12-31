const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

function responder(corpo: unknown, status = 200) {
  return Response.json(corpo, { status, headers: { "Cache-Control": "no-store" } });
}

// O MaxRPG não libera leitura direta pelo navegador de outros sites, então a
// ficha compartilhada passa por aqui e volta só com o que o token usa.
export default async (req: Request) => {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!ID.test(id)) return responder({ erro: "Use o link de compartilhamento de uma ficha do MaxRPG." }, 400);

  try {
    const resposta = await fetch(`https://maxrpg.io/api/v1/characters/${id}/view`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(9000)
    });
    if ([401, 403, 404].includes(resposta.status)) {
      return responder({ erro: "Ficha indisponível. Confira o link e ative o compartilhamento no MaxRPG." }, 404);
    }
    if (!resposta.ok) throw new Error(`MaxRPG respondeu ${resposta.status}`);
    const corpo = await resposta.json();
    const ficha = corpo?.data ?? corpo;
    const condicoes = Array.isArray(ficha?.conditions) ? ficha.conditions : [];
    return responder({
      nome: ficha?.name,
      hp: ficha?.current_hit_points,
      hpMax: ficha?.max_hit_points,
      temp: ficha?.temporary_hit_points ?? 0,
      ca: ficha?.armor_class,
      cond: condicoes.map((condicao: any) => typeof condicao === "string" ? condicao : condicao?.name).filter(Boolean)
    });
  } catch (erro) {
    console.error("Falha ao consultar o MaxRPG", erro);
    return responder({ erro: "O MaxRPG não respondeu. Tente novamente em instantes." }, 502);
  }
};

export const config = { path: "/api/maxrpg", method: "GET" };
