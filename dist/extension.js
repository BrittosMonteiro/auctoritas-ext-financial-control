// sdk/auctoritas.ts
/** Ajuda de tipagem para declarar uma extensão. */
function defineExtension(ext) {
	return ext;
}
// sdk/react.ts
var shared$1 = globalThis.__AUCTORITAS__;
if (!shared$1) throw new Error("Auctoritas: React compartilhado não encontrado. A extensão precisa rodar dentro do app.");
var { Children, Component, Fragment: Fragment$1, PureComponent, StrictMode, Suspense, cloneElement, createContext, createElement, createRef, forwardRef, isValidElement, lazy, memo, startTransition, use, useActionState, useCallback, useContext, useDebugValue, useDeferredValue, useEffect, useId, useImperativeHandle, useInsertionEffect, useLayoutEffect, useMemo, useOptimistic, useReducer, useRef, useState, useSyncExternalStore, useTransition, version: version$1 } = shared$1.React;
// node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var toKebabCase = (value) => {
	if (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) return value;
	return (value.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
};
// node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
	if (iconNode == null) throw new Error("[lucide]: iconNode is required when icon name is used");
	return {
		name: toKebabCase(iconName),
		size: 24,
		node: iconNode,
		...aliases.length > 0 ? { aliases } : {}
	};
}
// node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase = (string) => {
	let out = "";
	let upperNext = false;
	for (const ch of string) {
		if (ch === "-" || ch === "_" || ch <= " ") {
			upperNext = out.length > 0;
			continue;
		}
		if (out.length === 0) out += ch.toLowerCase();
		else out += upperNext ? ch.toUpperCase() : ch;
		upperNext = false;
	}
	return out;
};
// node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase = (string) => {
	const camelCase = toCamelCase(string);
	return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
};
// node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses = (...classes) => {
	const tokens = /* @__PURE__ */ new Set();
	for (const cls of classes) {
		if (typeof cls !== "string") continue;
		for (const token of cls.split(/\s+/)) if (token) tokens.add(token);
	}
	return [...tokens].join(" ");
};
// node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
	return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
	const attributeNames = params.attributeNames ?? {};
	const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
	const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
	const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
	const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
	const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
	const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
	const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
	let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
	if (params.absoluteStrokeWidth) {
		const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
		if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
	}
	return [
		"svg",
		{
			...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
				attrs[getAttributeName(attrName)] = value;
				return attrs;
			}, {}),
			..."color" in params && params.color && { [getAttributeName("stroke")]: params.color },
			..."size" in params && isDefined(params.size) && {
				[getAttributeName("width")]: params.size,
				[getAttributeName("height")]: params.size
			},
			..."width" in params && isDefined(params.width) && { [getAttributeName("width")]: params.width },
			..."height" in params && isDefined(params.height) && { [getAttributeName("height")]: params.height },
			[getAttributeName("stroke-width")]: calculatedStrokeWidth,
			...className && { [getAttributeName("class")]: className },
			[getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
			...params.hasA11yProp === false ? { [getAttributeName("aria-hidden")]: "true" } : {},
			..."attributes" in params && params.attributes
		},
		icon.node.map((child) => {
			const [name, attrs, children] = child;
			const nextAttrs = params.nonScalingStroke ? {
				[getAttributeName("vector-effect")]: "non-scaling-stroke",
				...attrs
			} : attrs;
			return children ? [
				name,
				nextAttrs,
				children
			] : [name, nextAttrs];
		})
	];
}
// node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
	return buildLucideIconNode(icon, {
		...params,
		attributeNames: {
			...params.attributeNames,
			class: "className",
			"stroke-width": "strokeWidth",
			"stroke-linecap": "strokeLinecap",
			"stroke-linejoin": "strokeLinejoin",
			"vector-effect": "vectorEffect"
		}
	});
}
// node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp = (props) => {
	if (props == null || typeof props !== "object") return false;
	for (const prop in props) if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) return true;
	return false;
};
// node_modules/lucide-react/dist/esm/context.mjs
var LucideContext = createContext({});
var useLucideContext = () => useContext(LucideContext);
// node_modules/lucide-react/dist/esm/Icon.mjs
/**
* @license lucide-react v1.97.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Icon = forwardRef(({ color, size, width, height, strokeWidth, absoluteStrokeWidth, nonScalingStroke, className = "", children, iconNode = [], icon = {
	node: iconNode,
	aliases: [],
	size: 24
}, ...rest }, ref) => {
	const { size: contextSize = 24, strokeWidth: contextStrokeWidth = 2, absoluteStrokeWidth: contextAbsoluteStrokeWidth = false, nonScalingStroke: contextNonScalingStroke = false, color: contextColor = "currentColor", className: contextClass = "" } = useLucideContext() ?? {};
	const hasAccessibleProp = hasA11yProp(rest);
	const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
		color: color ?? contextColor,
		width: width ?? size ?? contextSize,
		height: height ?? size ?? contextSize,
		strokeWidth: strokeWidth ?? contextStrokeWidth,
		absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
		nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
		className: mergeClasses(contextClass, className),
		hasA11yProp: hasAccessibleProp,
		attributes: rest
	});
	return createElement(name, {
		ref,
		...svgAttributes
	}, [...builtIconNode.map(([tag, attrs]) => createElement(tag, attrs)), ...Array.isArray(children) ? children : [children]]);
});
// node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
	const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
	const Component = forwardRef(({ className, ...props }, ref) => createElement(Icon, {
		ref,
		icon: iconData,
		className,
		...props
	}));
	if (iconData.name) Component.displayName = toPascalCase(iconData.name);
	return Component;
}
// node_modules/lucide-react/dist/esm/icons/chevron-left.mjs
var __iconData$5 = {
	name: "chevron-left",
	size: 24,
	node: [["path", {
		d: "m15 18-6-6 6-6",
		key: "1wnfg3"
	}]]
};
__iconData$5.node;
var ChevronLeft = createLucideIcon(__iconData$5);
// node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
var __iconData$4 = {
	name: "chevron-right",
	size: 24,
	node: [["path", {
		d: "m9 18 6-6-6-6",
		key: "mthhwq"
	}]]
};
__iconData$4.node;
var ChevronRight = createLucideIcon(__iconData$4);
// node_modules/lucide-react/dist/esm/icons/pencil.mjs
var __iconData$3 = {
	name: "pencil",
	size: 24,
	node: [["path", {
		d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
		key: "1a8usu"
	}], ["path", {
		d: "m15 5 4 4",
		key: "1mk7zo"
	}]]
};
__iconData$3.node;
var Pencil = createLucideIcon(__iconData$3);
// node_modules/lucide-react/dist/esm/icons/plus.mjs
var __iconData$2 = {
	name: "plus",
	size: 24,
	node: [["path", {
		d: "M5 12h14",
		key: "1ays0h"
	}], ["path", {
		d: "M12 5v14",
		key: "s699le"
	}]]
};
__iconData$2.node;
var Plus = createLucideIcon(__iconData$2);
// node_modules/lucide-react/dist/esm/icons/rotate-ccw-clock.mjs
var __iconData$1 = {
	name: "rotate-ccw-clock",
	size: 24,
	node: [
		["path", {
			d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",
			key: "1357e3"
		}],
		["path", {
			d: "M3 3v5h5",
			key: "1xhq8a"
		}],
		["path", {
			d: "M12 7v5l4 2",
			key: "1fdv2h"
		}]
	],
	aliases: ["history"]
};
__iconData$1.node;
var RotateCcwClock = createLucideIcon(__iconData$1);
// node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData = {
	name: "trash",
	size: 24,
	node: [
		["path", {
			d: "M10 11v6",
			key: "nco0om"
		}],
		["path", {
			d: "M14 11v6",
			key: "outv1u"
		}],
		["path", {
			d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",
			key: "miytrc"
		}],
		["path", {
			d: "M3 6h18",
			key: "d0wm0j"
		}],
		["path", {
			d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
			key: "e791ji"
		}]
	],
	aliases: ["trash-2"]
};
__iconData.node;
var Trash = createLucideIcon(__iconData);
// src/livro.ts
var VAZIO = {
	v: 1,
	valorInicial: null,
	transacoes: []
};
var CHAVE = "dados";
/**
* Lê um valor digitado e devolve centavos, ou null se for inválido.
* Aceita '1234', '1234,5', '1.234,56', 'R$ 10,00' e também '12.50', porque
* alguns teclados numéricos só oferecem o ponto.
*/
function lerValor(texto) {
	let s = texto.replace(/^\s*R\$/i, "").trim();
	if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, "");
	const m = /^(\d{1,10})(?:[.,](\d{1,2}))?$/.exec(s);
	return m ? Number(m[1]) * 100 + Number((m[2] ?? "").padEnd(2, "0")) : null;
}
/** Divide em centavos inteiros. A 1ª parcela recebe a sobra, para a soma dar o total. */
function dividir(centavos, parcelas) {
	const valor = Math.floor(centavos / parcelas);
	return Array.from({ length: parcelas }, (_, i) => i === 0 ? centavos - valor * (parcelas - 1) : valor);
}
/** Soma meses a 'YYYY-MM-DD'. Se o dia não existir no mês, usa o último: 31/01 + 1 = 28/02. */
function somarMeses(data, meses) {
	const [ano, mes, dia] = data.split("-").map(Number);
	const total = ano * 12 + (mes - 1) + meses;
	const novoAno = Math.floor(total / 12);
	const novoMes = total % 12 + 1;
	const ultimoDia = new Date(novoAno, novoMes, 0).getDate();
	const doisDigitos = (n) => String(n).padStart(2, "0");
	return `${String(novoAno).padStart(4, "0")}-${doisDigitos(novoMes)}-${doisDigitos(Math.min(dia, ultimoDia))}`;
}
/** Data de hoje no fuso do aparelho. */
function hoje() {
	const d = /* @__PURE__ */ new Date();
	return [
		d.getFullYear(),
		d.getMonth() + 1,
		d.getDate()
	].map((n) => String(n).padStart(2, "0")).join("-");
}
/**
* Uma transação por parcela, uma por mês a partir da data informada ou de hoje.
*/
function parcelar(transacao, parcelas) {
	if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > 24 || transacao.centavos < parcelas) throw new Error("Parcelamento inválido.");
	const inicio = transacao.data ?? hoje();
	if (parcelas === 1) return [{
		...transacao,
		data: inicio
	}];
	return dividir(transacao.centavos, parcelas).map((centavos, i) => ({
		...transacao,
		centavos,
		data: somarMeses(inicio, i),
		parcela: {
			numero: i + 1,
			de: parcelas,
			centavosTotal: transacao.centavos
		}
	}));
}
var proximaData = (r) => somarMeses(r.inicio, r.lancadas);
/** Datas que já chegaram e ainda não viraram transação. */
function datasVencidas(r, dia) {
	const datas = [];
	for (let n = r.lancadas; somarMeses(r.inicio, n) <= dia; n++) datas.push(somarMeses(r.inicio, n));
	return datas;
}
var proximoId = (itens) => Math.max(0, ...itens.map((i) => i.id)) + 1;
/** Cria as transações das datas que já chegaram, inclusive as de meses em que o app não foi aberto. */
function lancarVencidas(d, dia) {
	const novas = (d.recorrencias ?? []).flatMap((r) => datasVencidas(r, dia).map((data) => ({
		tipo: r.tipo,
		centavos: r.centavos,
		data,
		descricao: r.descricao,
		mensal: true
	})));
	if (novas.length === 0) return d;
	novas.sort((a, b) => a.data.localeCompare(b.data));
	const id = proximoId(d.transacoes);
	return {
		...d,
		transacoes: [...d.transacoes, ...novas.map((t, i) => ({
			...t,
			id: id + i
		}))],
		recorrencias: d.recorrencias?.map((r) => ({
			...r,
			lancadas: r.lancadas + datasVencidas(r, dia).length
		}))
	};
}
/** Transações com data futura só contam no valor atual quando a data chega. */
var ehFutura = (t, dia) => t.data != null && t.data > dia;
/** Da data mais recente para a mais antiga; no mesmo dia, a última registrada primeiro. Sem data, no fim. */
var porData = (transacoes) => [...transacoes].sort((a, b) => (b.data ?? "").localeCompare(a.data ?? "") || b.id - a.id);
/** 'YYYY-MM-DD' → 'YYYY-MM'. */
var mesDe = (data) => data.slice(0, 7);
/** Total do mês ('YYYY-MM'), só com o que já conta no valor atual. */
function resumoDoMes(transacoes, mes, dia) {
	const doMes = transacoes.filter((t) => t.data && mesDe(t.data) === mes && !ehFutura(t, dia));
	const somar = (tipo) => doMes.reduce((total, t) => total + (t.tipo === tipo ? t.centavos : 0), 0);
	return {
		entradas: somar("entrada"),
		saidas: somar("saida")
	};
}
/** Separa as futuras e agrupa o resto por mês, tudo na ordem de `porData`. */
function agruparHistorico(transacoes, dia) {
	const futuras = [];
	const semData = [];
	const meses = [];
	for (const t of porData(transacoes)) if (!t.data) semData.push(t);
	else if (ehFutura(t, dia)) futuras.push(t);
	else if (meses.at(-1)?.mes === mesDe(t.data)) meses.at(-1).itens.push(t);
	else meses.push({
		mes: mesDe(t.data),
		itens: [t]
	});
	return {
		futuras,
		meses,
		semData
	};
}
/** Valor na data `dia` ('YYYY-MM-DD'). Transações sem data sempre contam. */
function saldoAtual({ valorInicial, transacoes }, dia) {
	return transacoes.filter((t) => !ehFutura(t, dia)).reduce((total, t) => total + (t.tipo === "entrada" ? t.centavos : -t.centavos), valorInicial ?? 0);
}
/**
* Parcelas da mesma compra que ainda existem, incluindo a própria transação.
* As parcelas são gravadas juntas, com ids seguidos, então `id - numero` é igual
* em todas elas e diferente em cada compra.
*/
function parcelasDaCompra(transacoes, t) {
	const { parcela, id } = t;
	if (!parcela) return [t];
	return transacoes.filter((x) => x.parcela && x.id - x.parcela.numero === id - parcela.numero);
}
/**
* Estado compartilhado entre o card e o painel do histórico, que podem estar
* visíveis ao mesmo tempo. As gravações entram numa fila, para uma não
* sobrescrever a outra.
*/
var Livro = class Livro {
	storage;
	dados;
	ouvintes = /* @__PURE__ */ new Set();
	fila = Promise.resolve();
	constructor(storage, dados) {
		this.storage = storage;
		this.dados = dados;
	}
	static async abrir(storage) {
		return new Livro(storage, await storage.get(CHAVE, VAZIO));
	}
	atual = () => this.dados;
	observar = (fn) => {
		this.ouvintes.add(fn);
		return () => this.ouvintes.delete(fn);
	};
	definirValorInicial(centavos) {
		return this.alterar((d) => ({
			...d,
			valorInicial: centavos
		}));
	}
	/** `transacao.centavos` é o valor total; com 2 parcelas ou mais, ele é dividido entre elas. */
	registrar(transacao, parcelas = 1) {
		return this.alterar((d) => {
			const id = proximoId(d.transacoes);
			const novas = parcelar(transacao, parcelas).map((t, i) => ({
				...t,
				id: id + i
			}));
			return {
				...d,
				transacoes: [...d.transacoes, ...novas]
			};
		});
	}
	/** Repete todo mês a partir da data informada ou de hoje, já lançando o que venceu. */
	registrarMensal({ data, ...resto }, dia = hoje()) {
		return this.alterar((d) => {
			const recorrencias = d.recorrencias ?? [];
			const nova = {
				...resto,
				id: proximoId(recorrencias),
				inicio: data ?? dia,
				lancadas: 0
			};
			return lancarVencidas({
				...d,
				recorrencias: [...recorrencias, nova]
			}, dia);
		});
	}
	/** Chamado ao abrir o app e quando o dia vira. Pode repetir: cada data é lançada uma vez só. */
	lancarRecorrencias(dia) {
		return this.alterar((d) => lancarVencidas(d, dia));
	}
	/**
	* Muda a repetição daqui para a frente; o que já foi lançado fica como está.
	* `data` é a nova próxima data, ou null para manter a atual.
	*/
	editarRecorrencia(id, { data, ...resto }, dia) {
		return this.alterar((d) => {
			const agenda = data ? {
				inicio: data,
				lancadas: 0
			} : {};
			const recorrencias = d.recorrencias?.map((r) => r.id === id ? {
				...r,
				...resto,
				...agenda
			} : r);
			return lancarVencidas({
				...d,
				recorrencias
			}, dia);
		});
	}
	/** Para de repetir. As transações já lançadas continuam. */
	excluirRecorrencia(id) {
		return this.alterar((d) => ({
			...d,
			recorrencias: d.recorrencias?.filter((r) => r.id !== id)
		}));
	}
	/**
	* Numa parcela, valor e data mudam só nela, e o total da compra acompanha;
	* tipo e descrição mudam em todas. Apagar a data equivale a hoje, menos nas
	* transações antigas que já não tinham.
	*/
	editar(id, nova) {
		return this.alterar((d) => {
			const alvo = d.transacoes.find((t) => t.id === id);
			if (!alvo) return d;
			const compra = new Set(parcelasDaCompra(d.transacoes, alvo));
			const { tipo, descricao, centavos } = nova;
			const data = nova.data ?? (alvo.data === null ? null : hoje());
			return {
				...d,
				transacoes: d.transacoes.map((t) => {
					if (!compra.has(t)) return t;
					const parcela = t.parcela && {
						...t.parcela,
						centavosTotal: t.parcela.centavosTotal + centavos - alvo.centavos
					};
					return {
						...t,
						tipo,
						descricao,
						...parcela && { parcela },
						...t === alvo && {
							centavos,
							data
						}
					};
				})
			};
		});
	}
	excluir(id) {
		return this.alterar((d) => ({
			...d,
			transacoes: d.transacoes.filter((t) => t.id !== id)
		}));
	}
	/** Exclui a transação e as outras parcelas da mesma compra. */
	excluirCompra(id) {
		return this.alterar((d) => {
			const alvo = d.transacoes.find((t) => t.id === id);
			if (!alvo) return d;
			const compra = new Set(parcelasDaCompra(d.transacoes, alvo));
			return {
				...d,
				transacoes: d.transacoes.filter((t) => !compra.has(t))
			};
		});
	}
	alterar(mudar) {
		const gravacao = this.fila.then(async () => {
			const novo = mudar(this.dados);
			if (novo === this.dados) return;
			await this.storage.set(CHAVE, novo);
			this.dados = novo;
			for (const fn of this.ouvintes) fn();
		});
		this.fila = gravacao.catch(() => {});
		return gravacao;
	}
};
// src/comum.ts
var moeda = new Intl.NumberFormat("pt-BR", {
	style: "currency",
	currency: "BRL"
});
var formatar = (centavos) => moeda.format(centavos / 100);
var nomeDa = (t) => t.descricao ?? (t.tipo === "entrada" ? "Entrada" : "Saída");
var detalheParcela = ({ parcela: p }) => p && `Parcela ${p.numero}/${p.de} · Total ${formatar(p.centavosTotal)}`;
/** Centavos no formato aceito pelos campos de valor: 123456 → '1234,56'. */
var paraCampo = (centavos) => (centavos / 100).toFixed(2).replace(".", ",");
var mesPorExtenso = new Intl.DateTimeFormat("pt-BR", {
	month: "long",
	year: "numeric"
});
/** '2027-01' → 'Janeiro de 2027'. */
var nomeDoMes = (mes) => {
	const nome = mesPorExtenso.format(/* @__PURE__ */ new Date(`${mes}-01T12:00`));
	return nome[0].toUpperCase() + nome.slice(1);
};
var formatarData = (data) => data.split("-").reverse().join("/");
/** Evita envio duplicado e mostra uma mensagem se a gravação falhar. */
function useEnvio() {
	const [erro, setErro] = useState(null);
	const [salvando, setSalvando] = useState(false);
	const enviar = async (gravar) => {
		setErro(null);
		setSalvando(true);
		try {
			await gravar();
		} catch {
			setErro("Não foi possível salvar. Tente de novo.");
		} finally {
			setSalvando(false);
		}
	};
	return {
		erro,
		setErro,
		salvando,
		enviar
	};
}
/** Data de hoje, atualizada se o dia virar com o app aberto ou em segundo plano. */
function useHoje() {
	const [dia, setDia] = useState(hoje);
	useEffect(() => {
		const atualizar = () => setDia(hoje());
		const timer = setInterval(atualizar, 6e4);
		document.addEventListener("visibilitychange", atualizar);
		return () => {
			clearInterval(timer);
			document.removeEventListener("visibilitychange", atualizar);
		};
	}, []);
	return dia;
}
/** Data de hoje; ao abrir e quando o dia vira, lança as recorrências que venceram. */
function useDia(livro) {
	const dia = useHoje();
	useEffect(() => {
		livro.lancarRecorrencias(dia).catch(() => {});
	}, [livro, dia]);
	return dia;
}
var useDados = (livro) => useSyncExternalStore(livro.observar, livro.atual);
// sdk/jsx-runtime.ts
var shared = globalThis.__AUCTORITAS__;
if (!shared) throw new Error("Auctoritas: runtime JSX compartilhado não encontrado. A extensão precisa rodar dentro do app.");
var { jsx, jsxs, Fragment } = shared.jsxRuntime;
shared.jsxRuntime.jsx;
// src/Formulario.tsx
/** Campos comuns a criar e editar transações e repetições. */
function useCampos(inicial) {
	const [tipo, setTipo] = useState(inicial?.tipo ?? "entrada");
	const [valor, setValor] = useState(inicial ? paraCampo(inicial.centavos) : "");
	const [data, setData] = useState(inicial?.data ?? "");
	const [descricao, setDescricao] = useState(inicial?.descricao ?? "");
	return {
		tipo,
		setTipo,
		valor,
		setValor,
		data,
		setData,
		descricao,
		setDescricao,
		centavos: lerValor(valor)
	};
}
function Formulario({ rotulo, campos: c, rotuloValor = "Valor (R$)", rotuloData = "Data (opcional)", textoSalvar, children, validar, salvar, onFechar }) {
	const { erro, setErro, salvando, enviar } = useEnvio();
	const submit = (e) => {
		e.preventDefault();
		if (!c.centavos) return setErro("Informe um valor maior que zero, como 25,90.");
		const transacao = {
			tipo: c.tipo,
			centavos: c.centavos,
			data: c.data || null,
			descricao: c.descricao.trim() || null
		};
		const problema = validar?.(transacao);
		if (problema) return setErro(problema);
		enviar(async () => {
			await salvar(transacao);
			onFechar();
		});
	};
	return /* @__PURE__ */ jsxs("form", {
		className: "ext-financas-form",
		"aria-label": rotulo,
		onSubmit: submit,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "segmented",
				role: "radiogroup",
				"aria-label": "Tipo de transação",
				children: ["entrada", "saida"].map((t) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "radio",
					"aria-checked": c.tipo === t,
					className: c.tipo === t ? "active" : "",
					onClick: () => c.setTipo(t),
					children: t === "entrada" ? "Adicionar" : "Remover"
				}, t))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "due-row",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "field",
					children: [/* @__PURE__ */ jsx("span", { children: rotuloValor }), /* @__PURE__ */ jsx("input", {
						inputMode: "decimal",
						placeholder: "0,00",
						value: c.valor,
						onChange: (e) => c.setValor(e.target.value)
					})]
				}), /* @__PURE__ */ jsxs("label", {
					className: "field",
					children: [/* @__PURE__ */ jsx("span", { children: rotuloData }), /* @__PURE__ */ jsx("input", {
						type: "date",
						value: c.data,
						onChange: (e) => c.setData(e.target.value)
					})]
				})]
			}),
			children,
			/* @__PURE__ */ jsxs("label", {
				className: "field",
				children: [/* @__PURE__ */ jsx("span", { children: "Descrição (opcional)" }), /* @__PURE__ */ jsx("input", {
					maxLength: 200,
					value: c.descricao,
					onChange: (e) => c.setDescricao(e.target.value)
				})]
			}),
			erro && /* @__PURE__ */ jsx("p", {
				className: "error",
				role: "alert",
				children: erro
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "ext-actions",
				children: [/* @__PURE__ */ jsx("button", {
					className: "btn primary",
					disabled: salvando,
					children: textoSalvar
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					className: "btn ghost",
					onClick: onFechar,
					children: "Cancelar"
				})]
			})
		]
	});
}
// src/CardFinancas.tsx
function FormValorInicial({ livro }) {
	const [valor, setValor] = useState("");
	const { erro, setErro, salvando, enviar } = useEnvio();
	const submit = (e) => {
		e.preventDefault();
		const centavos = lerValor(valor);
		if (centavos == null) return setErro("Informe um valor válido, como 1.500,00.");
		enviar(() => livro.definirValorInicial(centavos));
	};
	return /* @__PURE__ */ jsxs("form", {
		className: "ext-financas-form",
		onSubmit: submit,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "due-row",
			children: [/* @__PURE__ */ jsxs("label", {
				className: "field",
				children: [/* @__PURE__ */ jsx("span", { children: "Valor inicial (R$)" }), /* @__PURE__ */ jsx("input", {
					inputMode: "decimal",
					placeholder: "0,00",
					value: valor,
					onChange: (e) => setValor(e.target.value)
				})]
			}), /* @__PURE__ */ jsx("button", {
				className: "btn primary",
				disabled: salvando,
				children: "Começar"
			})]
		}), erro && /* @__PURE__ */ jsx("p", {
			className: "error",
			role: "alert",
			children: erro
		})]
	});
}
/** Mostra o valor inicial; ao tocar, vira um campo. Enter salva; Esc ou sair do campo cancela. */
function ValorInicial({ livro, centavos }) {
	const [texto, setTexto] = useState(null);
	const { erro, setErro, salvando, enviar } = useEnvio();
	if (texto == null) return /* @__PURE__ */ jsxs("button", {
		className: "ext-financas-inicial muted",
		"aria-label": `Alterar valor inicial, ${formatar(centavos)}`,
		onClick: () => {
			setErro(null);
			setTexto(paraCampo(centavos));
		},
		children: [
			"Inicial: ",
			formatar(centavos),
			" ",
			/* @__PURE__ */ jsx(Pencil, {
				size: 12,
				"aria-hidden": "true"
			})
		]
	});
	const submit = (e) => {
		e.preventDefault();
		if (salvando) return;
		const novo = lerValor(texto);
		if (novo == null) return setErro("Informe um valor válido, como 1.500,00.");
		enviar(async () => {
			await livro.definirValorInicial(novo);
			setTexto(null);
		});
	};
	return /* @__PURE__ */ jsxs("form", {
		className: "field",
		onSubmit: submit,
		children: [/* @__PURE__ */ jsx("input", {
			autoFocus: true,
			inputMode: "decimal",
			enterKeyHint: "done",
			"aria-label": "Valor inicial (R$)",
			value: texto,
			onFocus: (e) => e.target.select(),
			onChange: (e) => setTexto(e.target.value),
			onKeyDown: (e) => e.key === "Escape" && setTexto(null),
			onBlur: () => !salvando && setTexto(null)
		}), erro ? /* @__PURE__ */ jsx("small", {
			className: "error",
			role: "alert",
			children: erro
		}) : /* @__PURE__ */ jsx("small", {
			className: "muted",
			children: "Enter para salvar"
		})]
	});
}
/** Ex.: '4x de R$ 25,00' ou, com sobra, '1ª de R$ 33,34 + 2x de R$ 33,33'. */
function resumoParcelas(centavos, parcelas) {
	const [primeira, demais] = dividir(centavos, parcelas);
	return primeira === demais ? `${parcelas}x de ${formatar(demais)}` : `1ª de ${formatar(primeira)} + ${parcelas - 1}x de ${formatar(demais)}`;
}
/** Limite para uma data digitada errada não lançar centenas de meses de uma vez. */
var MESES_PASSADOS_MAX = 60;
function resumoMensal(data, vencidas) {
	const dia = Number((data || hoje()).slice(8));
	const quando = `Todo dia ${dia}${dia > 28 ? " ou no último dia do mês" : ""}, até você parar.`;
	if (vencidas === 0) return quando;
	return `${quando} ${vencidas === 1 ? "Lança 1 mês agora." : `Lança ${vencidas} meses agora, desde a data informada.`}`;
}
function FormTransacao({ livro, onFechar }) {
	const campos = useCampos();
	const { data, centavos } = campos;
	const [repeticao, setRepeticao] = useState("1");
	const mensal = repeticao === "mensal";
	const parcelas = mensal ? 1 : Number(repeticao);
	const vencidas = mensal ? datasVencidas({
		inicio: data || hoje(),
		lancadas: 0
	}, hoje()).length : 0;
	return /* @__PURE__ */ jsx(Formulario, {
		rotulo: "Nova transação",
		campos,
		rotuloValor: parcelas > 1 ? "Valor total (R$)" : void 0,
		rotuloData: mensal ? "Começa em (opcional)" : parcelas > 1 ? "Primeira parcela em (opcional)" : void 0,
		textoSalvar: "Salvar transação",
		validar: (nova) => {
			if (nova.centavos < parcelas) return "Cada parcela precisa ter pelo menos R$ 0,01.";
			if (mensal && vencidas > MESES_PASSADOS_MAX) return "Escolha uma data dos últimos 5 anos.";
			return null;
		},
		salvar: (nova) => mensal ? livro.registrarMensal(nova) : livro.registrar(nova, parcelas),
		onFechar,
		children: /* @__PURE__ */ jsxs("label", {
			className: "field",
			children: [
				/* @__PURE__ */ jsx("span", { children: "Repetição" }),
				/* @__PURE__ */ jsxs("select", {
					value: repeticao,
					onChange: (e) => setRepeticao(e.target.value),
					children: [
						/* @__PURE__ */ jsx("option", {
							value: "1",
							children: "Uma vez"
						}),
						/* @__PURE__ */ jsx("option", {
							value: "mensal",
							children: "Todo mês"
						}),
						/* @__PURE__ */ jsx("optgroup", {
							label: "Parcelar",
							children: Array.from({ length: 23 }, (_, i) => i + 2).map((n) => /* @__PURE__ */ jsxs("option", {
								value: n,
								children: [
									"Em ",
									n,
									"x"
								]
							}, n))
						})
					]
				}),
				mensal && /* @__PURE__ */ jsx("small", {
					className: "muted",
					children: resumoMensal(data, vencidas)
				}),
				parcelas > 1 && /* @__PURE__ */ jsxs("small", {
					className: "muted",
					children: [
						centavos != null && centavos >= parcelas && `${resumoParcelas(centavos, parcelas)}. `,
						"Uma por mês",
						!data && ", a partir de hoje",
						"."
					]
				})
			]
		})
	});
}
function CardFinancas({ livro, openPanel, panelOpen }) {
	const dados = useDados(livro);
	const dia = useDia(livro);
	const [formAberto, setFormAberto] = useState(false);
	if (dados.valorInicial == null) return /* @__PURE__ */ jsx(FormValorInicial, { livro });
	const saldo = saldoAtual(dados, dia);
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
		className: "ext-financas-resumo",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "ext-financas-saldo",
				children: [/* @__PURE__ */ jsx("strong", {
					className: saldo < 0 ? "ext-financas-negativo" : "",
					"aria-label": `Valor atual: ${formatar(saldo)}`,
					children: formatar(saldo)
				}), /* @__PURE__ */ jsx(ValorInicial, {
					livro,
					centavos: dados.valorInicial
				})]
			}),
			/* @__PURE__ */ jsx("button", {
				className: `icon-btn${panelOpen ? " on" : ""}`,
				title: "Histórico de transações",
				"aria-label": "Histórico de transações",
				onClick: openPanel,
				children: /* @__PURE__ */ jsx(RotateCcwClock, { size: 20 })
			}),
			!formAberto && /* @__PURE__ */ jsxs("button", {
				className: "btn primary",
				"aria-label": "Nova transação",
				onClick: () => setFormAberto(true),
				children: [/* @__PURE__ */ jsx(Plus, {
					size: 18,
					"aria-hidden": "true"
				}), " Nova"]
			})
		]
	}), formAberto && /* @__PURE__ */ jsx(FormTransacao, {
		livro,
		onFechar: () => setFormAberto(false)
	})] });
}
// src/Dialogo.tsx
function Dialogo({ titulo, fecharFora = false, onFechar, children }) {
	const ref = useRef(null);
	const tituloId = useId();
	const fechar = () => ref.current?.close();
	useEffect(() => {
		if (!ref.current?.open) ref.current?.showModal();
	}, []);
	return /* @__PURE__ */ jsx("dialog", {
		ref,
		className: "ext-financas-dialogo",
		"aria-labelledby": tituloId,
		onClose: onFechar,
		onClick: (e) => fecharFora && e.target === ref.current && fechar(),
		children: /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
			id: tituloId,
			children: titulo
		}), children(fechar)] })
	});
}
function DialogoConfirmar({ titulo, children, acoes, onFechar }) {
	const { erro, salvando, enviar } = useEnvio();
	return /* @__PURE__ */ jsx(Dialogo, {
		titulo,
		fecharFora: true,
		onFechar,
		children: (fechar) => /* @__PURE__ */ jsxs(Fragment, { children: [
			children,
			erro && /* @__PURE__ */ jsx("p", {
				className: "error",
				role: "alert",
				children: erro
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "ext-financas-dialogo-acoes",
				children: [/* @__PURE__ */ jsx("button", {
					className: "btn ghost",
					onClick: fechar,
					children: "Cancelar"
				}), acoes.map(({ texto, executar }) => /* @__PURE__ */ jsx("button", {
					className: "btn danger-solid",
					disabled: salvando,
					onClick: () => enviar(async () => {
						await executar();
						fechar();
					}),
					children: texto
				}, texto))]
			})
		] })
	});
}
// src/ResumoDoMes.tsx
/** Entradas, saídas e resultado de um mês, do primeiro com transações até o atual. */
function ResumoDoMes({ transacoes, dia }) {
	const [escolhido, setEscolhido] = useState(null);
	const atual = mesDe(dia);
	const primeiro = transacoes.reduce((menor, t) => t.data && mesDe(t.data) < menor ? mesDe(t.data) : menor, atual);
	const mes = escolhido && escolhido >= primeiro && escolhido < atual ? escolhido : atual;
	const { entradas, saidas } = resumoDoMes(transacoes, mes, dia);
	const resultado = entradas - saidas;
	const mudar = (meses) => setEscolhido(mesDe(somarMeses(`${mes}-01`, meses)));
	return /* @__PURE__ */ jsxs("section", {
		className: "ext-financas-mes",
		"aria-label": "Resumo do mês",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "ext-financas-mes-topo",
			children: [
				/* @__PURE__ */ jsx("button", {
					className: "icon-btn",
					"aria-label": "Mês anterior",
					disabled: mes <= primeiro,
					onClick: () => mudar(-1),
					children: /* @__PURE__ */ jsx(ChevronLeft, { size: 20 })
				}),
				/* @__PURE__ */ jsx("h3", {
					"aria-live": "polite",
					children: nomeDoMes(mes)
				}),
				/* @__PURE__ */ jsx("button", {
					className: "icon-btn",
					"aria-label": "Próximo mês",
					disabled: mes >= atual,
					onClick: () => mudar(1),
					children: /* @__PURE__ */ jsx(ChevronRight, { size: 20 })
				})
			]
		}), /* @__PURE__ */ jsxs("dl", { children: [
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: "Entradas" }), /* @__PURE__ */ jsx("dd", {
				className: "ext-financas-positivo",
				children: formatar(entradas)
			})] }),
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: "Saídas" }), /* @__PURE__ */ jsx("dd", {
				className: "ext-financas-negativo",
				children: formatar(saidas)
			})] }),
			/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", { children: "Resultado" }), /* @__PURE__ */ jsx("dd", {
				className: resultado < 0 ? "ext-financas-negativo" : "",
				children: formatar(resultado)
			})] })
		] })]
	});
}
// src/Historico.tsx
/** Tocar na linha edita; a lixeira exclui. */
function Linha({ item, detalhes, complemento = "", verboExcluir, onEditar, onExcluir }) {
	const nome = `${nomeDa(item)}${complemento}, ${formatar(item.centavos)}`;
	return /* @__PURE__ */ jsxs("li", { children: [/* @__PURE__ */ jsxs("button", {
		className: "ext-financas-linha",
		"aria-label": `Editar ${nome}`,
		onClick: onEditar,
		children: [/* @__PURE__ */ jsxs("span", {
			className: "ext-financas-info",
			children: [/* @__PURE__ */ jsxs("span", { children: [
				nomeDa(item),
				" ",
				/* @__PURE__ */ jsx(Pencil, {
					className: "muted",
					size: 12,
					"aria-hidden": "true"
				})
			] }), detalhes.map((texto) => texto && /* @__PURE__ */ jsx("small", {
				className: "muted",
				children: texto
			}, texto))]
		}), /* @__PURE__ */ jsxs("strong", {
			className: item.tipo === "entrada" ? "ext-financas-positivo" : "ext-financas-negativo",
			children: [
				item.tipo === "entrada" ? "+" : "−",
				" ",
				formatar(item.centavos)
			]
		})]
	}), /* @__PURE__ */ jsx("button", {
		className: "icon-btn",
		"aria-label": `${verboExcluir} ${nome}`,
		onClick: onExcluir,
		children: /* @__PURE__ */ jsx(Trash, { size: 18 })
	})] });
}
function EditarRecorrencia({ livro, recorrencia: r, dia, onFechar }) {
	const [proxima] = useState(() => proximaData(r));
	return /* @__PURE__ */ jsx(Formulario, {
		rotulo: "Editar repetição",
		campos: useCampos({
			...r,
			data: proxima
		}),
		rotuloData: "Próxima data",
		textoSalvar: "Salvar",
		validar: ({ data }) => data && data < dia ? "A próxima data não pode estar no passado." : null,
		salvar: (nova) => livro.editarRecorrencia(r.id, {
			...nova,
			data: nova.data === proxima ? null : nova.data
		}, dia),
		onFechar,
		children: /* @__PURE__ */ jsx("p", {
			className: "muted tiny",
			children: "Vale a partir da próxima data. O que já foi lançado não muda."
		})
	});
}
function EditarTransacao({ livro, transacao: t, parcelas, onFechar }) {
	return /* @__PURE__ */ jsxs(Formulario, {
		rotulo: "Editar transação",
		campos: useCampos(t),
		rotuloData: t.data ? "Data" : void 0,
		textoSalvar: "Salvar",
		salvar: (nova) => livro.editar(t.id, nova),
		onFechar,
		children: [t.parcela && /* @__PURE__ */ jsxs("p", {
			className: "muted tiny",
			children: [
				detalheParcela(t),
				". Valor e data mudam só nesta parcela",
				parcelas > 1 && "; tipo e descrição, em todas",
				"."
			]
		}), t.mensal && /* @__PURE__ */ jsx("p", {
			className: "muted tiny",
			children: "Muda só este mês. Para os próximos, edite em \"Todo mês\"."
		})]
	});
}
/** O que se repete todo mês, com a próxima data. */
function Recorrencias({ livro, recorrencias, dia }) {
	const porProxima = [...recorrencias].sort((a, b) => proximaData(a).localeCompare(proximaData(b)));
	const [editando, setEditando] = useState(null);
	const [parando, setParando] = useState(null);
	return /* @__PURE__ */ jsxs("section", { children: [
		/* @__PURE__ */ jsx("h3", {
			className: "ext-financas-titulo",
			children: "Todo mês"
		}),
		/* @__PURE__ */ jsx("ul", {
			className: "ext-financas-lista",
			children: porProxima.map((r) => /* @__PURE__ */ jsx(Linha, {
				item: r,
				detalhes: [`Próxima: ${formatarData(proximaData(r))}`],
				complemento: " todo mês",
				verboExcluir: "Parar de repetir",
				onEditar: () => setEditando(r),
				onExcluir: () => setParando(r)
			}, r.id))
		}),
		editando && /* @__PURE__ */ jsx(Dialogo, {
			titulo: "Editar repetição",
			onFechar: () => setEditando(null),
			children: (fechar) => /* @__PURE__ */ jsx(EditarRecorrencia, {
				livro,
				recorrencia: editando,
				dia,
				onFechar: fechar
			})
		}, editando.id),
		parando && /* @__PURE__ */ jsxs(DialogoConfirmar, {
			titulo: "Parar de repetir?",
			onFechar: () => setParando(null),
			acoes: [{
				texto: "Parar",
				executar: () => livro.excluirRecorrencia(parando.id)
			}],
			children: [/* @__PURE__ */ jsxs("p", { children: [
				nomeDa(parando),
				", ",
				formatar(parando.centavos),
				" por mês"
			] }), /* @__PURE__ */ jsx("p", {
				className: "muted tiny",
				children: "As transações já lançadas continuam no histórico."
			})]
		}, parando.id)
	] });
}
function Historico({ livro }) {
	const dados = useDados(livro);
	const dia = useDia(livro);
	const { transacoes, recorrencias = [] } = dados;
	const { futuras, meses, semData } = agruparHistorico(transacoes, dia);
	const [editando, setEditando] = useState(null);
	const [excluindo, setExcluindo] = useState(null);
	const alvo = excluindo ?? editando;
	const parcelas = alvo ? parcelasDaCompra(transacoes, alvo).length : 0;
	const lista = (itens) => /* @__PURE__ */ jsx("ul", {
		className: "ext-financas-lista",
		children: itens.map((t) => /* @__PURE__ */ jsx(Linha, {
			item: t,
			detalhes: [detalheParcela(t), t.data && `${formatarData(t.data)}${t.mensal ? " · Todo mês" : ""}`],
			complemento: t.parcela && `, parcela ${t.parcela.numero} de ${t.parcela.de}`,
			verboExcluir: "Excluir",
			onEditar: () => setEditando(t),
			onExcluir: () => setExcluindo(t)
		}, t.id))
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs("p", {
			className: "muted",
			children: ["Valor atual: ", formatar(saldoAtual(dados, dia))]
		}),
		/* @__PURE__ */ jsx(ResumoDoMes, {
			transacoes,
			dia
		}),
		recorrencias.length > 0 && /* @__PURE__ */ jsx(Recorrencias, {
			livro,
			recorrencias,
			dia
		}),
		transacoes.length === 0 && /* @__PURE__ */ jsx("p", {
			className: "muted tiny",
			children: "Nenhuma transação ainda."
		}),
		futuras.length > 0 && /* @__PURE__ */ jsxs("details", {
			className: "ext-financas-futuras",
			children: [/* @__PURE__ */ jsxs("summary", { children: [
				"Futuras (",
				futuras.length,
				") ",
				/* @__PURE__ */ jsx("small", {
					className: "muted",
					children: "ainda não contam no valor atual"
				})
			] }), lista(futuras)]
		}),
		meses.map(({ mes, itens }) => /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h3", {
			className: "ext-financas-titulo",
			children: nomeDoMes(mes)
		}), lista(itens)] }, mes)),
		semData.length > 0 && /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h3", {
			className: "ext-financas-titulo",
			children: "Sem data"
		}), lista(semData)] }),
		editando && /* @__PURE__ */ jsx(Dialogo, {
			titulo: "Editar transação",
			onFechar: () => setEditando(null),
			children: (fechar) => /* @__PURE__ */ jsx(EditarTransacao, {
				livro,
				transacao: editando,
				parcelas,
				onFechar: fechar
			})
		}, `editar-${editando.id}`),
		excluindo && /* @__PURE__ */ jsxs(DialogoConfirmar, {
			titulo: "Excluir transação?",
			onFechar: () => setExcluindo(null),
			acoes: [{
				texto: parcelas > 1 ? "Só esta parcela" : "Excluir",
				executar: () => livro.excluir(excluindo.id)
			}, ...parcelas > 1 ? [{
				texto: `Todas as ${parcelas} parcelas`,
				executar: () => livro.excluirCompra(excluindo.id)
			}] : []],
			children: [
				/* @__PURE__ */ jsxs("p", { children: [
					nomeDa(excluindo),
					", ",
					formatar(excluindo.centavos),
					excluindo.data && `, ${formatarData(excluindo.data)}`
				] }),
				excluindo.parcela && /* @__PURE__ */ jsx("p", {
					className: "muted tiny",
					children: detalheParcela(excluindo)
				}),
				excluindo.mensal && /* @__PURE__ */ jsx("p", {
					className: "muted tiny",
					children: "Exclui só este mês. A repetição continua."
				}),
				/* @__PURE__ */ jsx("p", {
					className: "muted tiny",
					children: "O valor atual será recalculado. Não é possível desfazer."
				})
			]
		}, `excluir-${excluindo.id}`)
	] });
}
var extension_default = {
	id: "financas",
	name: "Controle financeiro",
	version: "1.2.0",
	description: "Card na tela principal com o valor atual, entradas, saídas e histórico de transações.",
	author: "BrittosMonteiro",
	apiVersion: 1,
	repository: "https://github.com/BrittosMonteiro/auctoritas-ext-financial-control"
};
// src/index.tsx
var src_default = defineExtension({
	manifest: {
		id: extension_default.id,
		name: extension_default.name,
		version: extension_default.version,
		description: extension_default.description,
		author: extension_default.author,
		apiVersion: 1
	},
	async activate(ctx) {
		if (!ctx.contribute.homeCard) throw new Error("Atualize o Auctoritas para a versão 0.5.0 ou mais nova.");
		const livro = await Livro.abrir(ctx.storage);
		ctx.contribute.homeCard({
			id: "resumo",
			title: "Controle financeiro",
			component: (props) => /* @__PURE__ */ jsx(CardFinancas, {
				livro,
				...props
			}),
			panel: {
				title: "Histórico de transações",
				component: () => /* @__PURE__ */ jsx(Historico, { livro })
			}
		});
	}
});
export { src_default as default };
