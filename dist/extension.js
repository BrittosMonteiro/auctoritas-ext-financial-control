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
// src/comum.ts
var moeda = new Intl.NumberFormat("pt-BR", {
	style: "currency",
	currency: "BRL"
});
var formatar = (centavos) => moeda.format(centavos / 100);
var nomeDa = (t) => t.descricao ?? (t.tipo === "entrada" ? "Entrada" : "Saída");
var detalheParcela = ({ parcela: p }) => p && `Parcela ${p.numero}/${p.de} · Total ${formatar(p.centavosTotal)}`;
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
var useDados = (livro) => useSyncExternalStore(livro.observar, livro.atual);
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
* Sem parcelamento, a transação fica como foi informada, inclusive sem data.
*/
function parcelar(transacao, parcelas) {
	if (parcelas === 1) return [transacao];
	if (!Number.isInteger(parcelas) || parcelas < 1 || parcelas > 24 || transacao.centavos < parcelas) throw new Error("Parcelamento inválido.");
	const inicio = transacao.data ?? hoje();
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
function saldoAtual({ valorInicial, transacoes }) {
	return transacoes.reduce((total, t) => total + (t.tipo === "entrada" ? t.centavos : -t.centavos), valorInicial ?? 0);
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
			const id = Math.max(0, ...d.transacoes.map((t) => t.id)) + 1;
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
	excluir(id) {
		return this.alterar((d) => ({
			...d,
			transacoes: d.transacoes.filter((t) => t.id !== id)
		}));
	}
	alterar(mudar) {
		const gravacao = this.fila.then(async () => {
			const novo = mudar(this.dados);
			await this.storage.set(CHAVE, novo);
			this.dados = novo;
			for (const fn of this.ouvintes) fn();
		});
		this.fila = gravacao.catch(() => {});
		return gravacao;
	}
};
// sdk/jsx-runtime.ts
var shared = globalThis.__AUCTORITAS__;
if (!shared) throw new Error("Auctoritas: runtime JSX compartilhado não encontrado. A extensão precisa rodar dentro do app.");
var { jsx, jsxs, Fragment } = shared.jsxRuntime;
shared.jsxRuntime.jsx;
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
			setTexto((centavos / 100).toFixed(2).replace(".", ","));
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
function FormTransacao({ livro, onFechar }) {
	const [tipo, setTipo] = useState("entrada");
	const [valor, setValor] = useState("");
	const [data, setData] = useState("");
	const [descricao, setDescricao] = useState("");
	const [parcelas, setParcelas] = useState(1);
	const { erro, setErro, salvando, enviar } = useEnvio();
	const submit = (e) => {
		e.preventDefault();
		const centavos = lerValor(valor);
		if (!centavos) return setErro("Informe um valor maior que zero, como 25,90.");
		if (centavos < parcelas) return setErro("Cada parcela precisa ter pelo menos R$ 0,01.");
		enviar(async () => {
			await livro.registrar({
				tipo,
				centavos,
				data: data || null,
				descricao: descricao.trim() || null
			}, parcelas);
			onFechar();
		});
	};
	const total = lerValor(valor);
	return /* @__PURE__ */ jsxs("form", {
		className: "ext-financas-form",
		"aria-label": "Nova transação",
		onSubmit: submit,
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "segmented",
				role: "radiogroup",
				"aria-label": "Tipo de transação",
				children: ["entrada", "saida"].map((t) => /* @__PURE__ */ jsx("button", {
					type: "button",
					role: "radio",
					"aria-checked": tipo === t,
					className: tipo === t ? "active" : "",
					onClick: () => setTipo(t),
					children: t === "entrada" ? "Adicionar" : "Remover"
				}, t))
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "due-row",
				children: [/* @__PURE__ */ jsxs("label", {
					className: "field",
					children: [/* @__PURE__ */ jsx("span", { children: parcelas > 1 ? "Valor total (R$)" : "Valor (R$)" }), /* @__PURE__ */ jsx("input", {
						inputMode: "decimal",
						placeholder: "0,00",
						value: valor,
						onChange: (e) => setValor(e.target.value)
					})]
				}), /* @__PURE__ */ jsxs("label", {
					className: "field",
					children: [/* @__PURE__ */ jsx("span", { children: parcelas > 1 ? "Primeira parcela em (opcional)" : "Data (opcional)" }), /* @__PURE__ */ jsx("input", {
						type: "date",
						value: data,
						onChange: (e) => setData(e.target.value)
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "field",
				children: [
					/* @__PURE__ */ jsx("span", { children: "Parcelas" }),
					/* @__PURE__ */ jsx("select", {
						value: parcelas,
						onChange: (e) => setParcelas(Number(e.target.value)),
						children: Array.from({ length: 24 }, (_, i) => i + 1).map((n) => /* @__PURE__ */ jsx("option", {
							value: n,
							children: n === 1 ? "Sem parcelar" : `${n}x`
						}, n))
					}),
					parcelas > 1 && /* @__PURE__ */ jsxs("small", {
						className: "muted",
						children: [
							total != null && total >= parcelas && `${resumoParcelas(total, parcelas)}. `,
							"Uma por mês",
							!data && ", a partir de hoje",
							"."
						]
					})
				]
			}),
			/* @__PURE__ */ jsxs("label", {
				className: "field",
				children: [/* @__PURE__ */ jsx("span", { children: "Descrição (opcional)" }), /* @__PURE__ */ jsx("input", {
					maxLength: 200,
					value: descricao,
					onChange: (e) => setDescricao(e.target.value)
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
					children: "Salvar transação"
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
function CardFinancas({ livro, openPanel, panelOpen }) {
	const dados = useDados(livro);
	const [formAberto, setFormAberto] = useState(false);
	if (dados.valorInicial == null) return /* @__PURE__ */ jsx(FormValorInicial, { livro });
	const saldo = saldoAtual(dados);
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
// src/Historico.tsx
function DialogoExcluir({ transacao, onExcluir, onFechar }) {
	const ref = useRef(null);
	const { erro, salvando, enviar } = useEnvio();
	useEffect(() => {
		if (!ref.current?.open) ref.current?.showModal();
	}, []);
	return /* @__PURE__ */ jsx("dialog", {
		ref,
		className: "ext-financas-dialogo",
		"aria-labelledby": "ext-financas-dialogo-titulo",
		onClose: onFechar,
		onClick: (e) => e.target === ref.current && ref.current.close(),
		children: /* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsx("h3", {
				id: "ext-financas-dialogo-titulo",
				children: "Excluir transação?"
			}),
			/* @__PURE__ */ jsxs("p", { children: [
				nomeDa(transacao),
				", ",
				formatar(transacao.centavos),
				transacao.data && `, ${formatarData(transacao.data)}`
			] }),
			transacao.parcela && /* @__PURE__ */ jsxs("p", {
				className: "muted tiny",
				children: [detalheParcela(transacao), ". As outras parcelas continuam no histórico."]
			}),
			/* @__PURE__ */ jsx("p", {
				className: "muted tiny",
				children: "O valor atual será recalculado. Não é possível desfazer."
			}),
			erro && /* @__PURE__ */ jsx("p", {
				className: "error",
				role: "alert",
				children: erro
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "ext-financas-dialogo-acoes",
				children: [/* @__PURE__ */ jsx("button", {
					className: "btn ghost",
					onClick: () => ref.current?.close(),
					children: "Cancelar"
				}), /* @__PURE__ */ jsx("button", {
					className: "btn danger-solid",
					disabled: salvando,
					onClick: () => enviar(onExcluir),
					children: "Excluir"
				})]
			})
		] })
	});
}
function Historico({ livro }) {
	const dados = useDados(livro);
	const { transacoes } = dados;
	const [excluindo, setExcluindo] = useState(null);
	if (transacoes.length === 0) return /* @__PURE__ */ jsx("p", {
		className: "muted tiny",
		children: "Nenhuma transação ainda."
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs("p", {
			className: "muted",
			children: ["Valor atual: ", formatar(saldoAtual(dados))]
		}),
		/* @__PURE__ */ jsx("ul", {
			className: "ext-financas-lista",
			"aria-label": "Histórico de transações",
			children: [...transacoes].reverse().map((t) => /* @__PURE__ */ jsxs("li", { children: [
				/* @__PURE__ */ jsxs("span", {
					className: "ext-financas-info",
					children: [
						/* @__PURE__ */ jsx("span", { children: nomeDa(t) }),
						t.parcela && /* @__PURE__ */ jsx("small", {
							className: "muted",
							children: detalheParcela(t)
						}),
						t.data && /* @__PURE__ */ jsx("small", {
							className: "muted",
							children: formatarData(t.data)
						})
					]
				}),
				/* @__PURE__ */ jsxs("strong", {
					className: t.tipo === "entrada" ? "ext-financas-positivo" : "ext-financas-negativo",
					children: [
						t.tipo === "entrada" ? "+" : "−",
						" ",
						formatar(t.centavos)
					]
				}),
				/* @__PURE__ */ jsx("button", {
					className: "icon-btn",
					"aria-label": `Excluir ${nomeDa(t)}${t.parcela ? `, parcela ${t.parcela.numero} de ${t.parcela.de}` : ""}, ${formatar(t.centavos)}`,
					onClick: () => setExcluindo(t),
					children: /* @__PURE__ */ jsx(Trash, { size: 18 })
				})
			] }, t.id))
		}),
		excluindo && /* @__PURE__ */ jsx(DialogoExcluir, {
			transacao: excluindo,
			onFechar: () => setExcluindo(null),
			onExcluir: async () => {
				await livro.excluir(excluindo.id);
				setExcluindo(null);
			}
		}, excluindo.id)
	] });
}
var extension_default = {
	id: "financas",
	name: "Controle financeiro",
	version: "1.1.0",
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
