window.__ModuleLoader__.load({
	id: "dsh-think-translate",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		var react = require("react");
		var React = react.default !== undefined ? react.default : react;
		// Official Markdown renderer (loaded via the client module graph, declared
		// in dsh.client.external). Using it keeps official formatting — code-block
		// copy, syntax highlighting, tables, footnotes, file mentions — while this
		// plugin only supplies translated text. Falls back to the local Markdownish
		// if the dependency is unavailable.
		var primitives = null;
		try { primitives = require("@deepseek-ai/dsh-client-ui-primitives"); } catch (e) { primitives = null; }
		var MarkdownText = primitives && primitives.MarkdownText ? primitives.MarkdownText : null;
		// Settings nav glyph (DSH >= 0.1.5 exposes the seat). The shell's own table
		// is per-id with the settings gear for every plugin section, so without this
		// "思考链翻译" looks like the generic settings entry.
		var IconThink = primitives && primitives.IconThinkOutline16 ? primitives.IconThinkOutline16 : null;
		// Shown at the foot of the settings panel. The host's /_xlate/version route is
		// the source of truth; these constants cover the case where that route is not
		// there yet (an older process still serving the port), and the contract test
		// pins PLUGIN_VERSION to package.json so the two can never drift.
		var PLUGIN_NAME = "dsh-think-translate";
		var PLUGIN_VERSION = "1.2.29";
		var PLUGIN_REPO = "https://github.com/UncleK/dsh-think-translate";
		// The official MarkdownText contract changed in 0.1.2-alpha: it now takes a
		// nested `labels` object and dereferences it without defaults inside its code
		// fence and footnote renderers (context.labels.code.copyLabel), so a message with
		// a fenced block threw when only the old flat `codeLabels` prop was passed
		// (issue #3). Build the nested shape, and hand its code half to the old prop too,
		// so one build serves both the 0.1.1-rc and the 0.1.2+ platforms. The objects are
		// cached per UI_TEXT dictionary because MarkdownText is memoized: a fresh identity
		// on every render would silently defeat that memo.
		var mdLabelsCache = typeof WeakMap === "function" ? new WeakMap() : null;
		function markdownLabels(tt) {
			if (!tt) return undefined;
			if (mdLabelsCache) {
				var cached = mdLabelsCache.get(tt);
				if (cached) return cached;
			}
			var labels = {
				code: { copyLabel: tt.copy, copiedLabel: tt.copied },
				footnotes: tt.footnotes || "Footnotes",
			};
			if (mdLabelsCache) mdLabelsCache.set(tt, labels);
			return labels;
		}
		var IconChecklist = primitives ? (primitives.IconChecklistOutlineRegular || primitives.IconChecklistOutline14 || null) : null;
		var IconChevronUp = primitives ? (primitives.IconChevronUpOutlineRegular || primitives.IconChevronUpOutline14 || null) : null;
		var IconChevronDown = primitives ? (primitives.IconChevronDownOutlineRegular || primitives.IconChevronDownOutline14 || null) : null;
		var createElement = function (type, props) {
			var children = [];
			for (var i = 2; i < arguments.length; i++) children.push(arguments[i]);
			return React.createElement.apply(React, [type, props].concat(children));
		};
		var Fragment = React.Fragment;
		var useState = React.useState;
		var useEffect = React.useEffect;
		var useId = React.useId;
		var Component = React.Component;

		// ------------------------------------------------------------------
		// stylesheet (data-plugin-css pattern, same as shipped client bundles)
		// ------------------------------------------------------------------
		var CSS_TEXT = [
			".xl-think{margin:2px 0}",
			".xl-think-row{display:flex;align-items:baseline;gap:6px;width:100%;background:none;border:0;padding:2px 0;cursor:pointer;font:inherit;color:inherit;text-align:left}",
			".xl-chev{font-size:9px;opacity:.55;transition:transform .12s}",
			".xl-chev[data-open]{transform:rotate(90deg)}",
			".xl-think-title{font-size:12px;font-weight:600;opacity:.75;white-space:nowrap}",
			".xl-sep{flex:0 0 14px;height:1px;background:currentColor;opacity:.18;align-self:center}",
			".xl-think-summary{font-size:12px;opacity:.55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:64ch}",
			".xl-think-body{margin:4px 0 6px 14px;padding:6px 10px;border-left:2px solid rgba(127,127,127,.35);font-size:12.5px;line-height:1.6;opacity:.85;white-space:pre-wrap;word-break:break-word}",
			".xl-trans{padding:4px 0}",
			".xl-orig{margin-top:4px;opacity:.75}",
			".xl-orig summary{cursor:pointer;font-size:11px;opacity:.6}",
			".xl-orig-text{margin-top:2px;opacity:.8}",
			".xl-warn{font-size:10px;color:#c0392b;opacity:.8}",
			".xl-md{font-size:14px;line-height:1.65}",
			".xl-md .xl-p{margin:6px 0;white-space:pre-wrap;word-break:break-word}",
			".xl-md .xl-h{margin:10px 0 4px;font-weight:600}",
			".xl-md .xl-pre{background:rgba(127,127,127,.12);border-radius:6px;padding:8px 10px;overflow:auto;font-size:12.5px}",
			".xl-md .xl-code{background:rgba(127,127,127,.15);border-radius:4px;padding:0 4px;font-size:.92em}",
			".xl-md .xl-bq{border-left:3px solid rgba(127,127,127,.35);margin:6px 0;padding:2px 10px;opacity:.85}",
			".xl-md .xl-ul,.xl-md .xl-ol{margin:6px 0;padding-left:22px}",
			".xl-md .xl-link{color:#4c9aff;text-decoration:none}",
			".xl-trans-after{margin:2px 0 8px;padding:4px 10px;border-left:2px solid rgba(76,154,255,.45);font-size:13.5px;opacity:.9}",
			".xl-review-xlate{margin:2px 0 0;padding:5px 10px;border-left:2px solid rgba(76,154,255,.45);font-size:13.5px;line-height:1.55;white-space:pre-wrap;word-break:break-word;opacity:.95}",
			".xl-review-label{display:block;font-size:11px;line-height:16px;opacity:.55;margin-bottom:2px}",
			".xl-review-body{white-space:pre-wrap;word-break:break-word}",
			".xl-todo{margin:2px 0}",
			".xl-row{display:flex;align-items:center;gap:8px;width:100%;background:none;border:0;padding:3px 0;cursor:pointer;font:inherit;color:inherit;text-align:left}",
			".xl-dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto;background:rgba(127,127,127,.5)}",
			".xl-dot-ok{background:#3fa45b}",
			".xl-title{font-size:12.5px;font-weight:600;opacity:.8;white-space:nowrap}",
			".xl-summary{font-size:12.5px;opacity:.65;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".xl-suffix{font-size:11px;opacity:.6}",
			".xl-items{margin:4px 0 6px 16px;display:flex;flex-direction:column;gap:3px}",
			".xl-item{display:flex;gap:8px;font-size:12.5px;line-height:1.5;align-items:baseline}",
			".xl-glyph{flex:0 0 auto;opacity:.7}",
			".xl-item-text{opacity:.85;word-break:break-word}",
			".xl-panel{display:flex;flex-direction:column;gap:10px;font-size:13px}",
			".xl-page{box-sizing:border-box;height:100%;overflow:auto;padding:36px;color:var(--dsw-alias-label-primary,inherit);background:var(--dsw-alias-bg-base,transparent);container-type:inline-size}",
			".xl-page-content{max-width:1440px;margin:0 auto}",
			".xl-page-heading{display:flex;align-items:center;gap:16px;margin-bottom:28px}",
			".xl-page-mark{display:grid;place-items:center;flex:none;width:48px;height:48px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary,#4c9aff) 18%,transparent);border-radius:14px;color:var(--dsw-alias-brand-primary,#4c9aff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4c9aff) 7%,transparent)}",
			".xl-page-title{margin:0;font-size:24px;line-height:34px;font-weight:600;letter-spacing:-.02em}",
			".xl-page-subtitle{margin:4px 0 0;font-size:13px;line-height:21px;color:var(--dsw-alias-label-secondary,inherit)}",
			".xl-dashboard{display:grid!important;grid-template-columns:minmax(300px,1fr) minmax(0,1.25fr);gap:20px!important;align-items:start}",
			".xl-dashboard>.xl-options-card,.xl-dashboard>.xl-services-card{align-self:stretch}",
			".xl-dashboard>.xl-glossary-card,.xl-dashboard>.xl-status-card{grid-column:1/-1}",
			".xl-dashboard:not(.xl-dialog) .xl-glossary{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr);gap:18px 28px;align-items:start}",
			".xl-glossary-preset,.xl-glossary-custom{min-width:0}",
			".xl-glossary-preset strong,.xl-glossary-custom>strong{display:block;margin-bottom:12px;font-size:13px}",
			".xl-panel .xl-glossary-editor{display:block;margin-top:12px}",
			".xl-glossary-editor .xl-cfg{box-sizing:border-box;width:100%;max-width:none;min-height:140px}",
			".xl-glossary-message{grid-column:1/-1}",
			".xl-unsaved{margin:6px 0 10px;font-size:12px;line-height:19px;font-weight:500;color:var(--dsw-alias-brand-primary,#4c9aff)}",
			".xl-dashboard .xl-save-pending{border-color:var(--dsw-alias-brand-primary,#4c9aff);color:var(--dsw-alias-brand-primary,#4c9aff);background:color-mix(in srgb,var(--dsw-alias-brand-primary,#4c9aff) 7%,transparent)}",
			".xl-status-overview{display:grid;grid-template-columns:minmax(180px,1fr) minmax(260px,1.3fr) auto;gap:20px;align-items:center}",
			".xl-status-overview .xl-metrics{margin:0}",
			".xl-status-overview>.xl-err{grid-column:1/-1}",
			".xl-settings-card{min-width:0;padding:22px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.2));border-radius:16px;background:var(--dsw-alias-bg-layer-1,#fff);box-shadow:0 3px 12px rgba(0,0,0,.025)}",
			".xl-card-head{display:flex;align-items:center;gap:10px;margin-bottom:20px}",
			".xl-card-icon{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.08));color:var(--dsw-alias-label-secondary,inherit);flex:none}",
			".xl-card-title{margin:0;font-size:15px;line-height:24px;font-weight:600}",
			".xl-preferences{display:flex;flex-direction:column;gap:10px}",
			".xl-dashboard .xl-preferences{gap:0}",
			".xl-dashboard .xl-preferences label{justify-content:space-between;min-height:48px;gap:16px;padding:7px 0;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.13))}",
			".xl-dashboard .xl-preferences label:last-child{border-bottom:0}",
			".xl-dashboard .xl-preferences label>span{flex:1 1 auto;font-size:13px;line-height:20px;opacity:1}",
			".xl-dashboard .xl-preferences input[type=checkbox],.xl-dashboard .xl-pin input[type=checkbox]{order:2}",
			".xl-dashboard .xl-preferences .xl-sel{max-width:190px;min-height:32px;font-size:12px}",
			".xl-dashboard .xl-preferences input[type=checkbox],.xl-dashboard .xl-pin input[type=checkbox]{appearance:none;position:relative;box-sizing:border-box;width:32px;height:19px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.3));border-radius:999px;background:var(--dsw-alias-bg-layer-2,#ddd);transition:background .15s,border-color .15s;flex:none;margin:0}",
			".xl-dashboard .xl-preferences input[type=checkbox]::after,.xl-dashboard .xl-pin input[type=checkbox]::after{content:'';position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.15);transition:transform .15s}",
			".xl-dashboard .xl-preferences input[type=checkbox]:checked,.xl-dashboard .xl-pin input[type=checkbox]:checked{background:var(--dsw-alias-brand-primary,#4c9aff);border-color:var(--dsw-alias-brand-primary,#4c9aff)}",
			".xl-dashboard .xl-preferences input[type=checkbox]:checked::after,.xl-dashboard .xl-pin input[type=checkbox]:checked::after{transform:translateX(13px)}",
			".xl-dashboard input:focus-visible,.xl-dashboard button:focus-visible,.xl-dashboard select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,#4c9aff);outline-offset:3px}",
			".xl-dashboard .xl-pin{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:16px;padding-top:16px;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.2));font-size:12px;color:var(--dsw-alias-label-secondary,inherit)}",
			".xl-dashboard .xl-pin>span{flex:1 1 auto!important;font-size:12px!important}",
			".xl-dashboard .xl-provider-row{box-sizing:border-box;min-height:48px;gap:8px;padding:10px 12px;margin:8px 0;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.2));border-radius:10px;background:var(--dsw-alias-bg-base,transparent)}",
			".xl-dashboard .xl-provider-type{font-size:12px;opacity:1;color:var(--dsw-alias-label-secondary,inherit)}",
			".xl-dashboard .xl-provider-name:empty{display:none}",
			".xl-dashboard .xl-provider-row>.xl-chip{margin-left:auto}",
			".xl-dashboard .xl-provider-row>input[type=checkbox]{margin-left:auto;flex:none}",
			".xl-dashboard .xl-provider-row>.xl-chip+input[type=checkbox]{margin-left:0}",
			".xl-dashboard .xl-btn{min-height:29px;border-radius:7px;font-size:12px;padding:4px 9px;border-color:var(--dsw-alias-border-l1,rgba(127,127,127,.22))}",
			".xl-dashboard .xl-provider-row .xl-chip{font-size:11px;max-width:175px;padding:3px 8px}",
			".xl-dashboard .xl-unused{padding:14px;margin-top:18px!important;border:1px dashed var(--dsw-alias-border-l2,rgba(127,127,127,.25));border-radius:12px;background:var(--dsw-alias-bg-base,transparent)}",
			".xl-dashboard .xl-unused .xl-provider-row{margin:4px 0 0;padding:9px 0 0;border:0;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.14));border-radius:0;background:transparent}",
			".xl-dashboard .xl-local-memory{margin-top:18px!important;padding:16px;border-radius:12px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.06))}",
			".xl-dashboard .xl-local-memory>div:first-child{font-weight:500;opacity:1;margin-bottom:8px}",
			".xl-dashboard .xl-note{font-size:11.5px;line-height:19px;color:var(--dsw-alias-label-secondary,inherit);opacity:1}",
			".xl-current-label{margin-bottom:7px;font-size:11px;color:var(--dsw-alias-label-secondary,inherit)}",
			".xl-current-value{font-size:13px;line-height:21px;overflow-wrap:anywhere}",
			".xl-metrics{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:18px 0}",
			".xl-metric{padding:13px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.15));border-radius:10px;background:var(--dsw-alias-bg-base,transparent)}",
			".xl-metric-value{font-size:23px;line-height:31px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.02em}",
			".xl-metric-label{margin-top:3px;font-size:11px;color:var(--dsw-alias-label-secondary,inherit)}",
			".xl-dashboard>.xl-about{grid-column:1/-1;justify-content:space-between;padding:0 3px;font-size:11px;color:var(--dsw-alias-label-secondary,inherit);opacity:1}",
			".xl-dashboard.xl-dialog{display:flex!important;flex-direction:column;gap:12px!important;container-type:inline-size}",
			".xl-dialog .xl-settings-card{box-sizing:border-box;width:100%;padding:14px 16px;border-radius:12px;box-shadow:none}",
			".xl-dialog .xl-glossary{display:flex;flex-direction:column;gap:18px}",
			".xl-dialog .xl-glossary-editor .xl-cfg{min-height:110px}",
			".xl-dialog .xl-card-head{gap:8px;margin-bottom:12px}",
			".xl-dialog .xl-card-icon{width:25px;height:25px;border-radius:7px}",
			".xl-dialog .xl-card-title{font-size:13px;line-height:22px}",
			".xl-dialog .xl-preferences{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:16px}",
			".xl-dialog .xl-preferences label{box-sizing:border-box;min-height:38px;padding:8px 0;gap:12px}",
			".xl-dialog .xl-preferences label:nth-child(-n+2){flex-direction:column;align-items:stretch;justify-content:flex-start;gap:6px;padding:0 0 12px;border:0}",
			".xl-dialog .xl-preferences label:nth-child(-n+2)>span{flex:none;font-size:12px;color:var(--dsw-alias-label-secondary,inherit)}",
			".xl-dialog .xl-preferences label:nth-child(-n+2)>.xl-sel{box-sizing:border-box;width:100%;max-width:none;min-width:0}",
			".xl-dialog .xl-preferences label:nth-child(n+3){grid-column:1/-1}",
			".xl-dialog .xl-preferences label>span{line-height:20px}",
			".xl-dialog .xl-pin{box-sizing:border-box;min-height:36px;margin-top:8px;padding-top:10px;gap:12px}",
			".xl-dialog .xl-provider-row{min-height:38px;padding:7px 9px;margin:6px 0;gap:6px}",
			".xl-dialog .xl-provider-row .xl-chip{max-width:155px}",
			".xl-dialog .xl-unused{margin-top:12px!important;padding:12px 0 0;border:0;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.16));border-radius:0;background:transparent}",
			".xl-dialog .xl-local-memory{margin-top:12px!important;padding:12px;border-radius:8px}",
			".xl-dialog .xl-local-memory>div:first-child{margin-bottom:4px}",
			".xl-dialog .xl-kv{align-items:center;flex-wrap:wrap;gap:6px;line-height:21px}",
			".xl-dialog .xl-kv+.xl-kv{margin-top:8px}",
			".xl-dialog .xl-kv-value{flex:1 1 160px}",
			".xl-dialog>.xl-about{gap:8px;font-size:11px}",
			".xl-panel .xl-btn:disabled,.xl-panel .xl-btn:disabled:hover{opacity:.4;cursor:not-allowed;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.08));border-color:var(--dsw-alias-border-l1,rgba(127,127,127,.15));box-shadow:none}",
			"@container(max-width:440px){.xl-dialog .xl-preferences{grid-template-columns:minmax(0,1fr)}.xl-dialog .xl-provider-row{flex-wrap:wrap}.xl-dialog .xl-provider-type{flex-basis:100%}.xl-dialog .xl-provider-row>.xl-chip{margin-left:0}.xl-dialog .xl-provider-row>.xl-chip+input[type=checkbox]{margin-left:auto}}",
			"@container (max-width:820px){.xl-dashboard{grid-template-columns:minmax(0,1fr)}.xl-dashboard:not(.xl-dialog) .xl-glossary{grid-template-columns:minmax(0,1fr)}.xl-status-overview{grid-template-columns:minmax(0,1fr)}.xl-status-overview>.xl-btn{justify-self:start}.xl-dashboard>.xl-about{grid-column:1/-1}}",
			"@media(max-width:700px){.xl-page{padding:20px 16px}.xl-page-heading{gap:12px;margin-bottom:20px}.xl-page-title{font-size:21px}.xl-page-mark{width:42px;height:42px}.xl-settings-card{padding:18px}.xl-dashboard .xl-provider-row{flex-wrap:wrap}.xl-dashboard .xl-provider-type{flex-basis:100%;font-size:12px}.xl-dashboard .xl-provider-row>.xl-chip{margin-left:0}.xl-dashboard .xl-provider-row>.xl-chip+input[type=checkbox]{margin-left:auto}.xl-dashboard .xl-provider-row .xl-chip{max-width:190px}}",
			".xl-panel label{display:flex;gap:10px;align-items:center;min-height:28px}",
			".xl-panel label > span:first-child{flex:0 0 70px;font-size:12.5px;opacity:.85}",
			".xl-panel input[type=checkbox]{accent-color:var(--dsw-alias-brand-primary,#4c9aff);width:14px;height:14px;cursor:pointer}",
			".xl-note{font-size:11.5px;opacity:.6;line-height:1.5}",
			".xl-err{font-size:12px;color:var(--dsw-alias-state-error-primary,#c0392b);opacity:.9}",
			".xl-inspect{margin-left:auto;border:0;background:none;color:inherit;opacity:.45;cursor:pointer;font-size:11px}",
			".xl-kv{display:flex;gap:8px;font-size:12px}",
			".xl-kv b{opacity:.55;font-weight:500;flex:0 0 auto}",
			".xl-sel{font-size:12.5px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.35));border-radius:6px;padding:4px 8px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.1));color:var(--dsw-alias-label-primary,inherit);cursor:pointer;outline:none;transition:border-color .12s}",
			".xl-sel:hover{border-color:var(--dsw-alias-border-l2,rgba(127,127,127,.6))}",
			".xl-sel:focus{box-shadow:0 0 0 2px rgba(76,154,255,.28)}",
			".xl-sel option{background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-base,#fff));color:var(--dsw-alias-label-primary,#000)}",
			".xl-btn{border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.45));background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit);font-size:11.5px;border-radius:6px;padding:4px 12px;cursor:pointer;transition:background .12s,border-color .12s}",
			".xl-btn:hover{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12));border-color:var(--dsw-alias-border-l2,rgba(127,127,127,.7))}",
			".xl-hr{border:0;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.25));margin:2px 0}",
			".xl-cfg{width:100%;box-sizing:border-box;font-family:monospace;font-size:11px;line-height:1.5;padding:8px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.35));background:var(--dsw-alias-bg-base,rgba(127,127,127,.08));color:var(--dsw-alias-label-primary,inherit);outline:none}",
			".xl-cfg:focus{border-color:var(--dsw-alias-border-l2,rgba(127,127,127,.6));box-shadow:0 0 0 2px rgba(76,154,255,.2)}",
			".xl-progress{height:6px;border-radius:3px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.15));overflow:hidden;margin:4px 0}",
			".xl-progress-bar{height:100%;background:var(--dsw-alias-brand-primary,#4c9aff);border-radius:3px;transition:width .4s}",
			".xl-table-wrap{overflow-x:auto;margin:6px 0}",
			".xl-table{border-collapse:collapse;min-width:100%;font-size:13px;line-height:1.5}",
			".xl-table th,.xl-table td{border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.35));padding:6px 10px;text-align:left;vertical-align:top}",
			".xl-table th{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.1));font-weight:600}",
			".xl-table code{font-family:var(--dsw-font-mono,monospace);font-size:12px}",
			".xl-dock{box-sizing:border-box;flex:none;overflow:hidden;margin:0 auto;width:calc(100% - var(--dsh-composer-side-clearance) - var(--dsh-composer-side-clearance) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));max-width:calc(var(--dsh-composer-card-max-width) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-specific-tip);--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}",
			".xl-dock-body{display:flex;flex-direction:column;gap:8px;padding:6px 12px}",
			".xl-dock-header{display:flex;align-items:center;gap:10px;width:100%;padding:0;border:none;background:transparent;text-align:left;cursor:pointer}",
			".xl-dock-lead{display:grid;flex:none;place-items:center;color:var(--dsw-alias-label-tertiary)}",
			".xl-dock-title{flex:none;font-size:13px;line-height:24px;font-weight:500;color:var(--dsw-alias-label-primary)}",
			".xl-dock-progress{flex:1 1 auto;min-width:0;overflow:hidden;font-size:13px;line-height:20px;font-weight:400;color:var(--dsw-alias-label-tertiary);text-overflow:ellipsis;white-space:nowrap}",
			".xl-dock-chev{display:grid;flex:none;place-items:center;color:var(--dsw-alias-label-tertiary)}",
			".xl-dock-list{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none;max-height:180px;overflow-y:auto}",
			".xl-dock-item{display:flex;align-items:center;gap:10px;min-width:0;font-size:13px;line-height:20px;color:var(--dsw-alias-label-secondary)}",
			".xl-dock-glyph{display:grid;flex:none;place-items:center;width:16px;height:16px}",
			".xl-dock-glyph-ok{color:var(--dsw-alias-state-success-primary)}",
			".xl-dock-glyph-wait{color:var(--dsw-alias-label-caption)}",
			".xl-dock-glyph-run{color:var(--dsw-alias-state-business-primary);animation:xl-dock-spin 1s linear infinite}",
			".xl-dock-content{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			"@keyframes xl-dock-spin{to{transform:rotate(360deg)}}",
			".xl-provider-row{display:flex;align-items:center;gap:6px;padding:4px 0;border-bottom:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.15));cursor:grab}",
			".xl-provider-row:active{opacity:.55}",
			".xl-provider-type{font-size:11px;opacity:.6;flex:0 0 auto}",
			".xl-provider-name{font-size:12px;font-weight:500;flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".xl-provider-name-dsh{white-space:normal;overflow-wrap:anywhere}",
			".xl-badge{font-size:10px;line-height:16px;padding:0 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,rgba(127,127,127,.45));background:transparent;color:inherit;opacity:.7;font-weight:500;white-space:nowrap}",
			".xl-add-form{display:flex;flex-direction:column;gap:6px;padding:8px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.08));border-radius:8px;margin:4px 0}",
			".xl-form-row{display:flex;align-items:center;gap:8px}",
			".xl-form-label{flex:0 0 62px;font-size:11.5px;opacity:.65}",
			".xl-form-field{position:relative;display:inline-flex;align-items:center;gap:4px;min-width:0}",
			".xl-form-field .xl-cfg{flex:1 1 auto;min-width:0;width:auto}",
			".xl-caret{border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.35));background:transparent;color:inherit;font-size:10px;line-height:1;border-radius:6px;padding:4px 6px;cursor:pointer}",
			".xl-caret:hover{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12))}",
			".xl-menu{position:absolute;top:calc(100% + 2px);left:0;right:0;z-index:60;max-height:190px;overflow-y:auto;padding:2px;border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.4));border-radius:8px;background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-base,#fff));box-shadow:0 8px 24px rgba(0,0,0,.18)}",
			".xl-menu-item{display:block;width:100%;text-align:left;border:0;background:transparent;color:inherit;font-size:12px;line-height:1.6;padding:4px 8px;border-radius:6px;cursor:pointer;font-family:var(--dsw-font-mono,monospace)}",
			".xl-menu-item:hover{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.14))}",
			".xl-menu-item-active{color:var(--dsw-alias-brand-primary,#4c9aff);font-weight:600}",
			".xl-menu-note{font-size:11px;opacity:.55;padding:4px 8px 2px;margin-top:2px;border-top:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.2))}",
			".xl-caret:disabled{opacity:.35;cursor:default}",
			".xl-unused{opacity:.85}",
			".xl-kv-value{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".xl-kv-sep{opacity:.3;padding:0 1px}",
			".xl-about{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;line-height:20px;opacity:.75}",
			".xl-about .xl-btn{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:30px;line-height:20px;white-space:nowrap}",
			".xl-chip{border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.35));background:transparent;color:inherit;font-size:11px;border-radius:999px;padding:1px 8px;cursor:pointer;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
			".xl-chip:hover{border-color:var(--dsw-alias-border-l2,rgba(127,127,127,.7));background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.1))}",
			".xl-model-panel{margin:2px 0 8px 12px;padding:8px;border-left:2px solid rgba(127,127,127,.3);display:flex;flex-direction:column;gap:6px}",
			".xl-model-menu{display:flex;flex-wrap:wrap;gap:4px;max-height:180px;overflow-y:auto}",
			".xl-model-item{border:1px solid var(--dsw-alias-border-l1,rgba(127,127,127,.35));background:transparent;color:inherit;font-size:11.5px;border-radius:6px;padding:3px 8px;cursor:pointer;font-family:var(--dsw-font-mono,monospace)}",
			".xl-model-item:hover{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12))}",
			".xl-model-item-active{border-color:var(--dsw-alias-brand-primary,#4c9aff);color:var(--dsw-alias-brand-primary,#4c9aff)}",
			".xl-x-btn{border:0;background:none;color:inherit;opacity:.5;cursor:pointer;font-size:15px;line-height:1;padding:0 6px;border-radius:4px}",
			".xl-x-btn:hover{opacity:1;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.12))}",
			".xl-add-btn{padding:1px 7px;font-size:14px;line-height:1.35;font-weight:600}",
			".xl-provider-row .xl-sel{max-width:260px}",
			".xl-model-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
			".xl-model-row .xl-sel{max-width:220px}",
			".xl-settings-form label > span:first-child{flex:0 0 auto}",
		].join("\n");
		if (typeof document !== "undefined") {
			var existingStyle = document.querySelector('style[data-plugin-css="dsh-think-translate/styles.css"]');
			if (existingStyle === null) {
				var tag = document.createElement("style");
				tag.dataset.plugin = "dsh-think-translate";
				tag.dataset.pluginCss = "dsh-think-translate/styles.css";
				tag.textContent = CSS_TEXT;
				document.head.appendChild(tag);
			} else if (existingStyle.textContent !== CSS_TEXT) {
				// An HMR reload re-runs the factory while the old stylesheet lives
				// on: refresh it so rules added in this generation (e.g. the Auto
				// review block) apply without a full page reload.
				existingStyle.textContent = CSS_TEXT;
			}
		}

		// ------------------------------------------------------------------
		// settings store (persisted to localStorage; refreshes keep the choice)
		// ------------------------------------------------------------------
		function loadPref(k, d) {
			try {
				var v = localStorage.getItem("dsh-think-translate:" + k);
				return v === null ? d : v;
			} catch (e) { return d; }
		}
		function savePref(k, v) {
			try { localStorage.setItem("dsh-think-translate:" + k, String(v)); } catch (e) {}
		}
		var store = {
			lang: loadPref("lang", "zh-CN"), think: loadPref("think", "true") !== "false",
			todo: loadPref("todo", "true") !== "false", ans: loadPref("ans", "false") === "true", mode: loadPref("mode", "lazy"),
			review: loadPref("review", "true") !== "false",
			sidebar: loadPref("sidebar", "false") === "true",
			contextKnown: false, officialEnabled: false, cacheNamespace: "", cacheRevision: 0, contextError: false,
			listeners: new Set(),
			set: function (patch) {
				var changed = false;
				for (var k in patch) { if (store[k] !== patch[k]) { store[k] = patch[k]; changed = true; } }
				if (changed) {
					for (var k2 in patch) if (["contextKnown", "officialEnabled", "cacheNamespace", "cacheRevision", "contextError"].indexOf(k2) < 0) savePref(k2, store[k2]);
					store.listeners.forEach(function (f) { f(); });
				}
			},
			subscribe: function (f) { store.listeners.add(f); return function () { store.listeners.delete(f); }; }
		};
		function useStore() {
			var pair = useState(0);
			useEffect(function () {
				return store.subscribe(function () { pair[1](function (n) { return n + 1; }); });
			}, []);
			return store;
		}
		var LANGS = [["zh-CN", "中文"], ["en", "English"], ["ja", "日本語"], ["ko", "한국어"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"], ["ru", "Русский"], ["pt", "Português"]];
		// Settings UI strings, keyed by target language (follows store.lang).
		// Starting points for the custom-provider form: the cheap, high-value
		// endpoints people actually translate with. Every field stays editable, so
		// a preset that drifts out of date costs nothing but a retype.
		// Known endpoints, grouped by provider: the form suggests provider NAMES, and
		// once one is picked the model field offers that provider's usual models (the
		// cheap, translation-worthy ones first). Both fields stay free text — a private
		// gateway or a brand-new model is never blocked here.
		//
		// The model ids were checked against the vendors' own documentation on
		// 2026-09-11, and they do drift: Qwen retired qwen-turbo in July 2026, Moonshot
		// retired the whole moonshot-v1 series in August, and the Claude 3.x ids are
		// gone. That is why both menus end with "suggestions only" and the fields stay
		// editable — treat the list as a convenience, not a contract.
		var PROVIDER_PRESETS = [
		{ type: "openai", name: "DeepSeek", baseURL: "https://api.deepseek.com/v1", env: "DEEPSEEK_API_KEY", models: ["deepseek-flash", "deepseek-v4-pro"] },
		{ type: "openai", name: "OpenAI", baseURL: "https://api.openai.com/v1", env: "OPENAI_API_KEY", models: ["gpt-5.4-nano", "gpt-5.6-luna", "gpt-5.4-mini", "gpt-5.6-terra", "gpt-6-astra"] },
		{ type: "openai", name: "阿里云百炼", baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1", env: "DASHSCOPE_API_KEY", models: ["qwen3.5-flash", "qwen3.6-flash", "qwen3.7-plus", "qwen3.7-max"] },
		{ type: "openai", name: "智谱 GLM", baseURL: "https://open.bigmodel.cn/api/paas/v4", env: "ZHIPUAI_API_KEY", models: ["glm-5.3-flash", "glm-5.2", "glm-5.3"] },
		{ type: "openai", name: "月之暗面 Kimi", baseURL: "https://api.moonshot.cn/v1", env: "MOONSHOT_API_KEY", models: ["kimi-k2.6", "kimi-k3", "kimi-k2.7-code", "kimi-k2.7-code-highspeed"] },
		{ type: "openai", name: "硅基流动", baseURL: "https://api.siliconflow.cn/v1", env: "SILICONFLOW_API_KEY", models: ["Pro/deepseek-ai/DeepSeek-R1"] },
		{ type: "openai", name: "OpenRouter", baseURL: "https://openrouter.ai/api/v1", env: "OPENROUTER_API_KEY", models: ["openrouter/auto"] },
		{ type: "anthropic", name: "Anthropic", baseURL: "https://api.anthropic.com", env: "ANTHROPIC_API_KEY", models: ["claude-haiku-4-5-20251001", "claude-sonnet-5", "claude-opus-5", "claude-fable-5-1"] },
		];
		var UI_TEXT = {
			"zh-CN": {
				pageSubtitle: "管理目标语言、翻译范围与提供方。", pageOptions: "翻译偏好", pageServices: "翻译服务", pageActivity: "运行状态",
				targetLang: "目标语言", think: "翻译思考链（Think 行）", todo: "翻译任务卡片条目", ans: "翻译回答正文（追加译文）", mode: "翻译时机", modeEager: "全部预翻译（最高负荷）", modeLazy: "懒加载（推荐）", modeExpand: "仅展开时翻译（最低负荷）",
				reviewReason: "自动审查拒绝原因", review: "翻译自动审查的拒绝原因",
				sectionTitle: "思考链翻译", sidebarToggle: "在侧边栏显示翻译入口", thinking: "思考中", thinkTitle: "思考", original: "原文", transFail: "翻译失败·原文",
				tasks: "任务", taskList: "任务清单", doneFmt: "{d} 已完成 · {t} 项", stopped: "已停止",
				noLocalModel: "本地模型未安装", downloadModel: "下载模型", downloading: "下载中", verifying: "校验中", pullDone: "已安装并启用", pullError: "下载失败",
				installPrompt: "首次使用本地模型：选择后自动下载并启用（需 Ollama 正在运行）。", recommended: "推荐", otherModel: "其他模型", startDownload: "开始下载",
				loadingModels: "加载模型…",
				testing: "测试中…", connOk: "连通", connFail: "链路失败（将回退浏览器直连）",
				clearCache: "清空缓存", status: "成功/失败", cacheEntries: "缓存条目", lastError: "最近错误",
				providerUnavailable: "翻译服务未加载：插件的 host 半边未生效（常见于刚改过配置或更新后）。请重启 Web 再试——重启后翻译与设置将恢复正常。",
				providerDesc: "Google / Bing / 本地模型（自动选择）",
				labels: { google: "google gtx（免费）", bing: "bing（免费）", openai: "本地部署模型（Ollama）" },
				copy: "复制", copied: "已复制",
				providerAdd: "添加自定义提供方",
				providerType: "类型",
				providerBaseURL: "接口地址",
				providerApiKey: "API 密钥",
				footnotes: "脚注",
				dshImport: "重新扫描 DSH 配置",
				dshImportAll: "全部加入",
				dshImportEmpty: "DSH 里没有发现已配置的 provider",
				dshRescanning: "正在重新扫描 DSH 配置…",
				dshRescanDone: "重新扫描完成",
				providerDshList: "DSH 已配置提供方",
				starCta: "给个星星鼓励一下",
				providerPreset: "提供方",
				currentInUse: "当前使用",
				chooseModel: "选择模型",
				presetCustom: "自己填",
				providerModel: "模型",
				providerTest: "测试",
				providerEdit: "编辑",
				providerDelete: "删除",
				providerDsh: "DSH",
				providerHint: "仅为建议，可直接填写其他提供方",
				modelHint: "仅为建议，可直接输入模型名",
				providerUp: "上移",
				providerDown: "下移",
				providerOn: "开启",
				providerOff: "关闭",
				providerSaved: "已保存",
				providerDeleted: "已删除",
				providerDrag: "翻译优先级（拖动排序）",
				providerCancel: "取消",
				providerSave: "保存",
				providerSaveError: "保存失败",
				providerOpenAICompat: "OpenAI 兼容",
				providerUnused: "可用提供方（未在链中）",
				providerAddToChain: "加入链",
				providerRemoveFromChain: "移出链",
			},
			"en": {
				targetLang: "Target language", think: "Translate thinking chain", todo: "Translate task card items", ans: "Translate answer text (append translation)", mode: "When to translate", modeEager: "Pre-translate all (highest load)", modeLazy: "Lazy-load (recommended)", modeExpand: "Only on expand (lowest load)",
				reviewReason: "Auto-review rejection reason", review: "Translate auto-review rejection reasons",
				pageSubtitle: "Manage your language, translation scope and providers.", pageOptions: "Translation preferences", pageServices: "Translation services", pageActivity: "Activity",
				sectionTitle: "Think Translation", sidebarToggle: "Show translation in the sidebar", thinking: "Thinking", thinkTitle: "Think", original: "Original", transFail: "untranslated",
				tasks: "Tasks", taskList: "Tasks", doneFmt: "{d}/{t} done", stopped: "stopped",
				noLocalModel: "No local model installed", downloadModel: "Download model", downloading: "Downloading", verifying: "Verifying", pullDone: "Installed and enabled", pullError: "Download failed",
				installPrompt: "First time with a local model: picking one downloads and enables it automatically (Ollama must be running).", recommended: "Recommended", otherModel: "Other model", startDownload: "Start download",
				loadingModels: "Loading models…",
				testing: "Testing…", connOk: "Connected", connFail: "Chain failed (will fall back)",
				clearCache: "Clear cache", status: "ok / fail", cacheEntries: "cache entries", lastError: "last error",
				providerUnavailable: "Translation service not loaded: the plugin host half is inactive (common after config changes or updates). Restart the web app to restore translation and settings.",
				providerDesc: "Google / Bing / local model (auto)",
				labels: { google: "google gtx (free)", bing: "bing (free)", openai: "Local model (Ollama)" },
				copy: "Copy", copied: "Copied",
				providerAdd: "Add custom provider",
				providerType: "Type",
				providerBaseURL: "Base URL",
				providerApiKey: "API key",
				footnotes: "Footnotes",
				dshImport: "Rescan DSH config",
				dshImportAll: "Add all",
				dshImportEmpty: "No provider configured in DSH",
				dshRescanning: "Rescanning the DSH config…",
				dshRescanDone: "Rescan complete",
				providerDshList: "Configured in DSH",
				starCta: "Star it on GitHub",
				providerPreset: "Provider",
				currentInUse: "In use",
				chooseModel: "Choose model",
				presetCustom: "Custom",
				providerModel: "Model",
				providerTest: "test",
				providerEdit: "edit",
				providerDelete: "delete",
				providerDsh: "DSH",
				providerHint: "Suggestions only — type any provider",
				modelHint: "Suggestions only — type any model id",
				providerUp: "up",
				providerDown: "down",
				providerOn: "on",
				providerOff: "off",
				providerSaved: "Saved",
				providerDeleted: "Deleted",
				providerDrag: "Translation priority (drag to reorder)",
				providerCancel: "Cancel",
				providerSave: "Save",
				providerSaveError: "Save failed",
				providerOpenAICompat: "OpenAI-compatible",
				providerUnused: "Available providers (not in chain)",
				providerAddToChain: "Add to chain",
				providerRemoveFromChain: "Remove from chain",
			},
			"pt": {
				targetLang: "Idioma de destino", think: "Traduzir a cadeia de pensamento", todo: "Traduzir itens dos cartões de tarefas", ans: "Traduzir respostas (acrescentar tradução)", mode: "Quando traduzir", modeEager: "Pré-traduzir tudo (maior carga)", modeLazy: "Carregamento sob demanda (recomendado)", modeExpand: "Apenas ao expandir (menor carga)",
				reviewReason: "Motivo da recusa da revisão automática", review: "Traduzir motivos de recusa da revisão automática",
				pageSubtitle: "Gerencie o idioma, o conteúdo traduzido e os provedores.", pageOptions: "Preferências de tradução", pageServices: "Serviços de tradução", pageActivity: "Atividade",
				sectionTitle: "Tradução do pensamento", sidebarToggle: "Mostrar tradução na barra lateral", thinking: "Pensando", thinkTitle: "Pensamento", original: "Original", transFail: "sem tradução",
				tasks: "Tarefas", taskList: "Tarefas", doneFmt: "{d}/{t} concluídas", stopped: "interrompido",
				noLocalModel: "Nenhum modelo local instalado", downloadModel: "Baixar modelo", downloading: "Baixando", verifying: "Verificando", pullDone: "Instalado e ativado", pullError: "Falha no download",
				installPrompt: "Primeiro uso de um modelo local: a seleção baixa e ativa o modelo automaticamente (o Ollama deve estar em execução).", recommended: "Recomendado", otherModel: "Outro modelo", startDownload: "Iniciar download",
				loadingModels: "Carregando modelos…",
				testing: "Testando…", connOk: "Conectado", connFail: "Falha na sequência (tentará o próximo provedor)",
				clearCache: "Limpar cache", status: "sucesso / falha", cacheEntries: "entradas em cache", lastError: "último erro",
				providerUnavailable: "Serviço de tradução não carregado: a parte do plugin no host está inativa (comum após alterações ou atualizações). Reinicie o aplicativo web para restaurar a tradução e as configurações.",
				providerDesc: "Google / Bing / modelo local (automático)",
				labels: { google: "google gtx (grátis)", bing: "bing (grátis)", openai: "Modelo local (Ollama)" },
				copy: "Copiar", copied: "Copiado",
				providerAdd: "Adicionar provedor personalizado",
				providerType: "Tipo",
				providerBaseURL: "URL base",
				providerApiKey: "Chave de API",
				footnotes: "Notas de rodapé",
				dshImport: "Verificar novamente a configuração do DSH",
				dshImportAll: "Adicionar todos",
				dshImportEmpty: "Nenhum provedor configurado no DSH",
				dshRescanning: "Verificando novamente a configuração do DSH…",
				dshRescanDone: "Verificação concluída",
				providerDshList: "Configurados no DSH",
				starCta: "Dar uma estrela no GitHub",
				providerPreset: "Provedor",
				currentInUse: "Em uso",
				chooseModel: "Escolher modelo",
				presetCustom: "Personalizado",
				providerModel: "Modelo",
				providerTest: "testar",
				providerEdit: "editar",
				providerDelete: "excluir",
				providerDsh: "DSH",
				providerHint: "Apenas sugestões — digite qualquer provedor",
				modelHint: "Apenas sugestões — digite qualquer identificador de modelo",
				providerUp: "subir",
				providerDown: "descer",
				providerOn: "ativado",
				providerOff: "desativado",
				providerSaved: "Salvo",
				providerDeleted: "Excluído",
				providerDrag: "Prioridade de tradução (arraste para reordenar)",
				providerCancel: "Cancelar",
				providerSave: "Salvar",
				providerSaveError: "Falha ao salvar",
				providerOpenAICompat: "Compatível com OpenAI",
				providerUnused: "Provedores disponíveis (fora da sequência)",
				providerAddToChain: "Adicionar à sequência",
				providerRemoveFromChain: "Remover da sequência",
			},
			"ja": {
				targetLang: "対象言語", think: "思考チェーンを翻訳（Think 行）", todo: "タスクカード項目を翻訳", ans: "回答本文を翻訳（訳文を追加）", mode: "翻訳タイミング", modeEager: "すべて事前翻訳（最大負荷）", modeLazy: "遅延ロード（推奨）", modeExpand: "展開時のみ翻訳（最小負荷）",
				reviewReason: "自動レビュー却下理由", review: "自動レビュー却下の理由を翻訳",
				pageSubtitle: "翻訳先の言語、翻訳する内容、提供元を管理します。", pageOptions: "翻訳の設定", pageServices: "翻訳サービス", pageActivity: "利用状況",
				sectionTitle: "思考チェーン翻訳", sidebarToggle: "サイドバーに翻訳を表示", thinking: "思考中", thinkTitle: "思考", original: "原文", transFail: "翻訳失敗・原文",
				tasks: "タスク", taskList: "タスク一覧", doneFmt: "{d} 完了 · 全{t}件", stopped: "停止済み",
				noLocalModel: "ローカルモデル未インストール", downloadModel: "モデルをダウンロード", downloading: "ダウンロード中", verifying: "検証中", pullDone: "インストール済み・有効", pullError: "ダウンロード失敗",
				installPrompt: "初めてのローカルモデル：選択すると自動ダウンロードして有効化します（Ollama の起動が必要）。", recommended: "おすすめ", otherModel: "他のモデル", startDownload: "ダウンロード開始",
				loadingModels: "モデル読込中…",
				testing: "テスト中…", connOk: "接続OK", connFail: "リンク失敗（フォールバック）",
				clearCache: "キャッシュをクリア", status: "成功/失敗", cacheEntries: "キャッシュ件数", lastError: "最近のエラー",
				providerUnavailable: "翻訳サービスが読み込まれていません：プラグインのホスト側が無効です（設定変更やアップデート後に発生しがち）。Web を再起動すると翻訳と設定が復旧します。",
				providerDesc: "Google / Bing / ローカルモデル（自動）",
				labels: { google: "google gtx（無料）", bing: "bing（無料）", openai: "ローカルモデル（Ollama）" },
				providerAdd: "カスタム提供元を追加",
				providerType: "種類",
				providerBaseURL: "ベース URL",
				providerApiKey: "API キー",
				copy: "コピー", copied: "コピー済み",
				footnotes: "脚注",
				dshImport: "DSH 設定を再スキャン",
				dshImportAll: "すべて追加",
				dshImportEmpty: "DSH に設定済みプロバイダーがありません",
				dshRescanning: "DSH 設定を再スキャン中…",
				dshRescanDone: "再スキャン完了",
				providerDshList: "DSH に設定済みの提供元",
				starCta: "GitHub でスターを",
				providerPreset: "提供元",
				currentInUse: "使用中",
				chooseModel: "モデルを選択",
				presetCustom: "自分で入力",
				providerModel: "モデル",
				providerTest: "テスト",
				providerEdit: "編集",
				providerDelete: "削除",
				providerDsh: "DSH",
				providerHint: "候補のみ・自由に入力できます",
				modelHint: "候補のみ・モデル名を直接入力できます",
				providerUp: "上へ",
				providerDown: "下へ",
				providerOn: "オン",
				providerOff: "オフ",
				providerSaved: "保存しました",
				providerDeleted: "削除しました",
				providerDrag: "翻訳の優先順位（ドラッグで並べ替え）",
				providerCancel: "キャンセル",
				providerSave: "保存",
				providerSaveError: "保存に失敗",
				providerOpenAICompat: "OpenAI 互換",
				providerUnused: "利用可能な提供元（チェーン未参加）",
				providerAddToChain: "チェーンに追加",
				providerRemoveFromChain: "チェーンから外す",
			},
			"ko": {
				targetLang: "대상 언어", think: "사고 체인 번역（Think 행）", todo: "작업 카드 항목 번역", ans: "답변 본문 번역（번역 추가）", mode: "번역 시점", modeEager: "모두 사전 번역（최대 부하）", modeLazy: "지연 로딩（권장）", modeExpand: "펼칠 때만 번역（최소 부하）",
				reviewReason: "자동 검토 거부 사유", review: "자동 검토 거부 사유 번역",
				pageSubtitle: "대상 언어, 번역 범위와 제공자를 관리하세요.", pageOptions: "번역 환경설정", pageServices: "번역 서비스", pageActivity: "사용 현황",
				sectionTitle: "사고 체인 번역", sidebarToggle: "사이드바에 번역 표시", thinking: "생각 중", thinkTitle: "생각", original: "원문", transFail: "번역 실패·원문",
				tasks: "작업", taskList: "작업 목록", doneFmt: "{d}/{t} 완료", stopped: "중지됨",
				noLocalModel: "로컬 모델 미설치", downloadModel: "모델 다운로드", downloading: "다운로드 중", verifying: "검증 중", pullDone: "설치 완료·활성화", pullError: "다운로드 실패",
				installPrompt: "첫 로컬 모델: 선택하면 자동 다운로드 후 활성화됩니다(Ollama 실행 필요).", recommended: "권장", otherModel: "기타 모델", startDownload: "다운로드 시작",
				loadingModels: "모델 로딩 중…",
				testing: "테스트 중…", connOk: "연결됨", connFail: "체인 실패（폴백）",
				clearCache: "캐시 지우기", status: "성공/실패", cacheEntries: "캐시 항목", lastError: "최근 오류",
				providerUnavailable: "번역 서비스가 로드되지 않았습니다: 플러그인 호스트 측이 비활성 상태입니다(설정 변경이나 업데이트 후 흔함). 웹을 재시작하면 번역과 설정이 복구됩니다.",
				providerDesc: "Google / Bing / 로컬 모델（자동）",
				labels: { google: "google gtx（무료）", bing: "bing（무료）", openai: "로컬 모델（Ollama）" },
				providerAdd: "사용자 지정 제공자 추가",
				providerType: "유형",
				providerBaseURL: "베이스 URL",
				providerApiKey: "API 키",
				copy: "복사", copied: "복사됨",
				footnotes: "각주",
				dshImport: "DSH 설정 다시 검사",
				dshImportAll: "모두 추가",
				dshImportEmpty: "DSH에 구성된 제공자가 없습니다",
				dshRescanning: "DSH 설정을 다시 검사하는 중…",
				dshRescanDone: "다시 검사 완료",
				providerDshList: "DSH에 설정된 제공자",
				starCta: "GitHub에서 별 주기",
				providerPreset: "제공자",
				currentInUse: "사용 중",
				chooseModel: "모델 선택",
				presetCustom: "직접 입력",
				providerModel: "모델",
				providerTest: "테스트",
				providerEdit: "편집",
				providerDelete: "삭제",
				providerDsh: "DSH",
				providerHint: "추천 목록일 뿐입니다 · 직접 입력 가능",
				modelHint: "추천 목록일 뿐입니다 · 모델명 직접 입력 가능",
				providerUp: "위로",
				providerDown: "아래로",
				providerOn: "켜기",
				providerOff: "끄기",
				providerSaved: "저장됨",
				providerDeleted: "삭제됨",
				providerDrag: "번역 우선순위(끌어서 정렬)",
				providerCancel: "취소",
				providerSave: "저장",
				providerSaveError: "저장 실패",
				providerOpenAICompat: "OpenAI 호환",
				providerUnused: "사용 가능한 제공자(체인 미포함)",
				providerAddToChain: "체인에 추가",
				providerRemoveFromChain: "체인에서 제거",
			},
			"es": {
				targetLang: "Idioma de destino", think: "Traducir cadena de pensamiento", todo: "Traducir elementos de tarjeta de tareas", ans: "Traducir texto de respuesta", mode: "Cuándo traducir", modeEager: "Pre-traducir todo (carga máxima)", modeLazy: "Carga diferida (recomendado)", modeExpand: "Solo al expandir (carga mínima)",
				reviewReason: "Motivo del rechazo de la revisión automática", review: "Traducir los motivos de rechazo de la revisión automática",
				pageSubtitle: "Gestiona el idioma, el contenido traducido y los proveedores.", pageOptions: "Preferencias de traducción", pageServices: "Servicios de traducción", pageActivity: "Actividad",
				sectionTitle: "Traducción de cadena de pensamiento", sidebarToggle: "Mostrar traducción en la barra lateral", thinking: "Pensando…", thinkTitle: "Pensar", original: "Original", transFail: "Error de traducción",
				tasks: "Tareas", taskList: "Lista de tareas", doneFmt: "{d}/{t} completado", stopped: "detenido",
				noLocalModel: "Sin modelo local instalado", downloadModel: "Descargar modelo", downloading: "Descargando", verifying: "Verificando", pullDone: "Instalado y activado", pullError: "Error de descarga",
				installPrompt: "Primer uso: al elegir se descarga y activa automáticamente (Ollama debe estar en ejecución).", recommended: "Recomendado", otherModel: "Otro modelo", startDownload: "Iniciar descarga",
				loadingModels: "Cargando modelos…",
				testing: "Probando…", connOk: "Conectado", connFail: "Fallo de cadena (usará respaldo)",
				clearCache: "Limpiar caché", status: "éxito / fallo", cacheEntries: "entradas de caché", lastError: "último error",
				providerUnavailable: "Servicio de traducción no cargado: la mitad host del plugin está inactiva (común tras cambios de configuración o actualizaciones). Reinicie la web para restaurar la traducción y los ajustes.",
				providerDesc: "Google / Bing / modelo local (automático)",
				labels: { google: "google gtx (gratis)", bing: "bing (gratis)", openai: "Modelo local (Ollama)" },
				providerAdd: "Añadir proveedor personalizado",
				providerType: "Tipo",
				providerBaseURL: "URL base",
				providerApiKey: "Clave de API",
				copy: "Copiar", copied: "Copiado",
				footnotes: "Notas al pie",
				dshImport: "Reescanear la config de DSH",
				dshImportAll: "Añadir todo",
				dshImportEmpty: "No hay proveedores configurados en DSH",
				dshRescanning: "Reescaneando la config de DSH…",
				dshRescanDone: "Reescaneo completado",
				providerDshList: "Configurados en DSH",
				starCta: "Danos una estrella",
				providerPreset: "Proveedor",
				currentInUse: "En uso",
				chooseModel: "Elegir modelo",
				presetCustom: "Personalizado",
				providerModel: "Modelo",
				providerTest: "Probar",
				providerEdit: "Editar",
				providerDelete: "Eliminar",
				providerDsh: "DSH",
				providerHint: "Solo sugerencias: escribe el que quieras",
				modelHint: "Solo sugerencias: escribe cualquier modelo",
				providerUp: "Subir",
				providerDown: "Bajar",
				providerOn: "Activado",
				providerOff: "Desactivado",
				providerSaved: "Guardado",
				providerDeleted: "Eliminado",
				providerDrag: "Prioridad de traducción (arrastra para reordenar)",
				providerCancel: "Cancelar",
				providerSave: "Guardar",
				providerSaveError: "Error al guardar",
				providerOpenAICompat: "Compatible con OpenAI",
				providerUnused: "Proveedores disponibles (fuera de la cadena)",
				providerAddToChain: "Añadir a la cadena",
				providerRemoveFromChain: "Quitar de la cadena",
			},
			"fr": {
				targetLang: "Langue cible", think: "Traduire la chaîne de réflexion", todo: "Traduire les éléments de carte de tâches", ans: "Traduire le texte de réponse", mode: "Quand traduire", modeEager: "Tout pré-traduire (charge maximale)", modeLazy: "Chargement différé (recommandé)", modeExpand: "Uniquement à l'ouverture (charge minimale)",
				reviewReason: "Motif du refus de l'auto-vérification", review: "Traduire les motifs de refus de l'auto-vérification",
				pageSubtitle: "Gérez la langue, le contenu traduit et les fournisseurs.", pageOptions: "Préférences de traduction", pageServices: "Services de traduction", pageActivity: "Activité",
				sectionTitle: "Traduction de chaîne de réflexion", sidebarToggle: "Afficher la traduction dans la barre latérale", thinking: "Réflexion…", thinkTitle: "Réflexion", original: "Original", transFail: "Échec de traduction",
				tasks: "Tâches", taskList: "Liste des tâches", doneFmt: "{d}/{t} terminé", stopped: "arrêté",
				noLocalModel: "Aucun modèle local installé", downloadModel: "Télécharger le modèle", downloading: "Téléchargement…", verifying: "Vérification…", pullDone: "Installé et activé", pullError: "Échec du téléchargement",
				installPrompt: "Première utilisation : le choix télécharge et active automatiquement (Ollama doit tourner).", recommended: "Recommandé", otherModel: "Autre modèle", startDownload: "Démarrer le téléchargement",
				loadingModels: "Chargement des modèles…",
				testing: "Test en cours…", connOk: "Connecté", connFail: "Échec de chaîne (repli)",
				clearCache: "Vider le cache", status: "ok / échec", cacheEntries: "entrées de cache", lastError: "dernière erreur",
				providerUnavailable: "Service de traduction non chargé : la partie hôte du plugin est inactive (fréquent après des changements de config ou des mises à jour). Redémarrez la web pour restaurer la traduction et les réglages.",
				providerDesc: "Google / Bing / modèle local (auto)",
				labels: { google: "google gtx (gratuit)", bing: "bing (gratuit)", openai: "Modèle local (Ollama)" },
				providerAdd: "Ajouter un fournisseur personnalisé",
				providerType: "Type",
				providerBaseURL: "URL de base",
				providerApiKey: "Clé API",
				copy: "Copier", copied: "Copié",
				footnotes: "Notes de bas de page",
				dshImport: "Réanalyser la config DSH",
				dshImportAll: "Tout ajouter",
				dshImportEmpty: "Aucun fournisseur configuré dans DSH",
				dshRescanning: "Réanalyse de la config DSH…",
				dshRescanDone: "Réanalyse terminée",
				providerDshList: "Configurés dans DSH",
				starCta: "Mettre une étoile",
				providerPreset: "Fournisseur",
				currentInUse: "En cours d'utilisation",
				chooseModel: "Choisir un modèle",
				presetCustom: "Personnalisé",
				providerModel: "Modèle",
				providerTest: "Tester",
				providerEdit: "Modifier",
				providerDelete: "Supprimer",
				providerDsh: "DSH",
				providerHint: "Suggestions seulement : saisissez le vôtre",
				modelHint: "Suggestions seulement : saisissez un modèle",
				providerUp: "Monter",
				providerDown: "Descendre",
				providerOn: "Activé",
				providerOff: "Désactivé",
				providerSaved: "Enregistré",
				providerDeleted: "Supprimé",
				providerDrag: "Priorité de traduction (glisser pour réordonner)",
				providerCancel: "Annuler",
				providerSave: "Enregistrer",
				providerSaveError: "Échec de l'enregistrement",
				providerOpenAICompat: "Compatible OpenAI",
				providerUnused: "Fournisseurs disponibles (hors chaîne)",
				providerAddToChain: "Ajouter à la chaîne",
				providerRemoveFromChain: "Retirer de la chaîne",
			},
			"de": {
				targetLang: "Zielsprache", think: "Gedankenkette übersetzen", todo: "Aufgabenkartenelemente übersetzen", ans: "Antworttext übersetzen", mode: "Wann übersetzen", modeEager: "Alles vorübersetzen (höchste Last)", modeLazy: "Lazy laden (empfohlen)", modeExpand: "Nur beim Aufklappen (geringste Last)",
				reviewReason: "Ablehnungsgrund der automatischen Prüfung", review: "Ablehnungsgründe der automatischen Prüfung übersetzen",
				pageSubtitle: "Zielsprache, Übersetzungsumfang und Anbieter verwalten.", pageOptions: "Übersetzungseinstellungen", pageServices: "Übersetzungsdienste", pageActivity: "Aktivität",
				sectionTitle: "Übersetzung der Gedankenkette", sidebarToggle: "Übersetzung in der Seitenleiste anzeigen", thinking: "Denkt…", thinkTitle: "Denken", original: "Original", transFail: "Übersetzung fehlgeschlagen",
				tasks: "Aufgaben", taskList: "Aufgabenliste", doneFmt: "{d}/{t} erledigt", stopped: "gestoppt",
				noLocalModel: "Kein lokales Modell installiert", downloadModel: "Modell herunterladen", downloading: "Lade herunter…", verifying: "Prüfe…", pullDone: "Installiert und aktiviert", pullError: "Download fehlgeschlagen",
				installPrompt: "Erstnutzung: Auswahl lädt automatisch herunter und aktiviert (Ollama muss laufen).", recommended: "Empfohlen", otherModel: "Anderes Modell", startDownload: "Download starten",
				loadingModels: "Modelle laden…",
				testing: "Teste…", connOk: "Verbunden", connFail: "Kette fehlgeschlagen (Fallback)",
				clearCache: "Cache leeren", status: "ok / fehlgeschlagen", cacheEntries: "Cache-Einträge", lastError: "letzter Fehler",
				providerUnavailable: "Übersetzungsdienst nicht geladen: Die Host-Seite des Plugins ist inaktiv (häufig nach Konfigurationsänderungen oder Updates). Starten Sie die Web-App neu, um Übersetzung und Einstellungen wiederherzustellen.",
				providerDesc: "Google / Bing / lokales Modell (automatisch)",
				labels: { google: "google gtx (kostenlos)", bing: "bing (kostenlos)", openai: "Lokales Modell (Ollama)" },
				providerAdd: "Eigenen Anbieter hinzufügen",
				providerType: "Typ",
				providerBaseURL: "Basis-URL",
				providerApiKey: "API-Schlüssel",
				copy: "Kopieren", copied: "Kopiert",
				footnotes: "Fußnoten",
				dshImport: "DSH-Konfiguration neu einlesen",
				dshImportAll: "Alle hinzufügen",
				dshImportEmpty: "Kein konfigurierter Anbieter in DSH",
				dshRescanning: "DSH-Konfiguration wird neu eingelesen…",
				dshRescanDone: "Neu eingelesen",
				providerDshList: "In DSH konfiguriert",
				starCta: "Mit einem Stern danken",
				providerPreset: "Anbieter",
				currentInUse: "In Benutzung",
				chooseModel: "Modell wählen",
				presetCustom: "Selbst ausfüllen",
				providerModel: "Modell",
				providerTest: "Testen",
				providerEdit: "Bearbeiten",
				providerDelete: "Löschen",
				providerDsh: "DSH",
				providerHint: "Nur Vorschläge – eigener Name möglich",
				modelHint: "Nur Vorschläge – Modell frei eingeben",
				providerUp: "Nach oben",
				providerDown: "Nach unten",
				providerOn: "An",
				providerOff: "Aus",
				providerSaved: "Gespeichert",
				providerDeleted: "Gelöscht",
				providerDrag: "Übersetzungspriorität (zum Sortieren ziehen)",
				providerCancel: "Abbrechen",
				providerSave: "Speichern",
				providerSaveError: "Speichern fehlgeschlagen",
				providerOpenAICompat: "OpenAI-kompatibel",
				providerUnused: "Verfügbare Anbieter (nicht in der Kette)",
				providerAddToChain: "Zur Kette hinzufügen",
				providerRemoveFromChain: "Aus der Kette entfernen",
			},
			"ru": {
				targetLang: "Целевой язык", think: "Переводить цепочку размышлений", todo: "Переводить элементы карточек задач", ans: "Переводить текст ответа", mode: "Когда переводить", modeEager: "Переводить всё заранее (макс. нагрузка)", modeLazy: "Ленивая загрузка (рекомендуется)", modeExpand: "Только при раскрытии (мин. нагрузка)",
				reviewReason: "Причина отказа автопроверки", review: "Переводить причины отказа автопроверки",
				pageSubtitle: "Управляйте языком, областью перевода и провайдерами.", pageOptions: "Настройки перевода", pageServices: "Сервисы перевода", pageActivity: "Активность",
				sectionTitle: "Перевод цепочки размышлений", sidebarToggle: "Показывать перевод на боковой панели", thinking: "Размышление…", thinkTitle: "Размышление", original: "Оригинал", transFail: "Ошибка перевода",
				tasks: "Задачи", taskList: "Список задач", doneFmt: "{d}/{t} выполнено", stopped: "остановлено",
				noLocalModel: "Локальная модель не установлена", downloadModel: "Скачать модель", downloading: "Загрузка…", verifying: "Проверка…", pullDone: "Установлено и включено", pullError: "Ошибка загрузки",
				installPrompt: "Первое использование: выбор автоматически скачает и включит (Ollama должен работать).", recommended: "Рекомендуется", otherModel: "Другая модель", startDownload: "Начать загрузку",
				loadingModels: "Загрузка моделей…",
				testing: "Проверка…", connOk: "Подключено", connFail: "Сбой цепочки (запасной вариант)",
				clearCache: "Очистить кэш", status: "ок / сбой", cacheEntries: "записи кэша", lastError: "последняя ошибка",
				providerUnavailable: "Сервис перевода не загружен: host-часть плагина неактивна (часто после изменения конфигурации или обновления). Перезапустите web, чтобы восстановить перевод и настройки.",
				providerDesc: "Google / Bing / локальная модель (авто)",
				labels: { google: "google gtx (бесплатно)", bing: "bing (бесплатно)", openai: "Локальная модель (Ollama)" },
				providerAdd: "Добавить свой провайдер",
				providerType: "Тип",
				providerBaseURL: "Базовый URL",
				providerApiKey: "Ключ API",
				copy: "Копировать", copied: "Скопировано",
				footnotes: "Сноски",
				dshImport: "Пересканировать конфиг DSH",
				dshImportAll: "Добавить все",
				dshImportEmpty: "В DSH нет настроенных провайдеров",
				dshRescanning: "Пересканирую конфиг DSH…",
				dshRescanDone: "Сканирование завершено",
				providerDshList: "Настроены в DSH",
				starCta: "Поставить звезду",
				providerPreset: "Провайдер",
				currentInUse: "Используется",
				chooseModel: "Выбрать модель",
				presetCustom: "Свой",
				providerModel: "Модель",
				providerTest: "Проверить",
				providerEdit: "Изменить",
				providerDelete: "Удалить",
				providerDsh: "DSH",
				providerHint: "Только подсказки — можно ввести свой",
				modelHint: "Только подсказки — введите свой ID",
				providerUp: "Вверх",
				providerDown: "Вниз",
				providerOn: "Вкл",
				providerOff: "Выкл",
				providerSaved: "Сохранено",
				providerDeleted: "Удалено",
				providerDrag: "Приоритет перевода (перетащите для порядка)",
				providerCancel: "Отмена",
				providerSave: "Сохранить",
				providerSaveError: "Не удалось сохранить",
				providerOpenAICompat: "Совместимо с OpenAI",
				providerUnused: "Доступные провайдеры (не в цепочке)",
				providerAddToChain: "Добавить в цепочку",
				providerRemoveFromChain: "Убрать из цепочки",
			},
		};

		// ------------------------------------------------------------------
		// translation pipeline (same-origin Host owns provider routing)
		// ------------------------------------------------------------------

        var SAFETY_TEXT = {
            "zh-CN": ["已保存，留空保留原密钥", "移除已保存的密钥", "与官方插件二选一", "检测到官方思考翻译已启用。本插件已暂停翻译，请到“插件”页面关闭其中一个；关闭官方插件后本插件会自动恢复。", "本插件与官方思考翻译只能启用一个。", "暂时无法确认翻译配置，已保留原文。"],
            "en": ["Saved; leave blank to keep the key", "Remove saved key", "Choose one translation plugin", "Official thinking translation is enabled. This plugin is paused. Disable one on the Plugins page; this plugin resumes when the official plugin is disabled.", "Enable either this plugin or official thinking translation.", "Translation settings could not be checked; original text is retained."],
            "ja": ["保存済み。空欄で現在のキーを保持", "保存済みキーを削除", "翻訳プラグインを一つ選択", "公式の思考翻訳が有効です。このプラグインは停止中です。プラグイン画面で一方を無効にしてください。公式版を無効にすると自動再開します。", "このプラグインと公式の思考翻訳はどちらか一方を有効にしてください。", "翻訳設定を確認できないため、原文を保持しています。"],
            "ko": ["저장됨. 비워 두면 기존 키 유지", "저장된 키 삭제", "번역 플러그인 하나 선택", "공식 사고 번역이 활성화되어 이 플러그인을 일시 중지했습니다. 플러그인 화면에서 하나를 끄세요. 공식 플러그인을 끄면 자동으로 재개됩니다.", "이 플러그인과 공식 사고 번역 중 하나만 활성화하세요.", "번역 설정을 확인할 수 없어 원문을 유지합니다."],
            "es": ["Guardada; dejar vacío para conservarla", "Eliminar clave guardada", "Elige un solo complemento", "La traducción oficial está activa. Este complemento está en pausa. Desactiva uno en Complementos; se reanudará al desactivar el oficial.", "Activa este complemento o la traducción oficial, solo uno.", "No se pudo comprobar la configuración; se conserva el original."],
            "fr": ["Enregistrée ; laisser vide pour la conserver", "Supprimer la clé enregistrée", "Choisissez un seul plugin", "La traduction officielle est active. Ce plugin est en pause. Désactivez-en un dans Plugins ; il reprendra après désactivation du plugin officiel.", "Activez ce plugin ou la traduction officielle, un seul à la fois.", "Impossible de vérifier les réglages ; le texte original est conservé."],
            "de": ["Gespeichert; leer lassen zum Beibehalten", "Gespeicherten Schlüssel entfernen", "Ein Übersetzungsplugin auswählen", "Die offizielle Übersetzung ist aktiv. Dieses Plugin pausiert. Deaktivieren Sie eines unter Plugins. Nach Deaktivierung des offiziellen Plugins wird es fortgesetzt.", "Aktivieren Sie dieses Plugin oder die offizielle Übersetzung, nur eines.", "Einstellungen konnten nicht geprüft werden; der Originaltext bleibt erhalten."],
            "ru": ["Сохранён; оставьте пустым, чтобы сохранить", "Удалить сохранённый ключ", "Выберите один плагин перевода", "Официальный перевод включён. Этот плагин приостановлен. Отключите один на странице плагинов. После отключения официального плагина работа возобновится.", "Включите только этот плагин или официальный перевод.", "Не удалось проверить настройки; сохранён исходный текст."],
            "pt": ["Salva; deixe vazio para manter a chave", "Remover chave salva", "Escolha um único plugin", "A tradução oficial está ativa. Este plugin está pausado. Desative um em Plugins; ele será retomado ao desativar o oficial.", "Ative este plugin ou a tradução oficial, apenas um.", "Não foi possível verificar as configurações; o original foi mantido."]
        };
        Object.keys(SAFETY_TEXT).forEach(function (lang) {
            ["keySaved", "keyClear", "conflictTitle", "conflictMessage", "exclusiveNote", "contextUnavailable"].forEach(function (key, index) { UI_TEXT[lang][key] = SAFETY_TEXT[lang][index]; });
        });

        var GLOSSARY_TEXT = {
            "zh-CN": ["术语表","为当前目标语言固定译法，每行“原词 => 译词”。英文按完整词匹配且不区分大小写；代码、路径不替换。保存后旧译文缓存失效。","启用自定义词条","保存术语表","保存中…","术语表已保存","第 {n} 行格式不正确或原词重复，请使用“原词 => 译词”。","每种语言最多 128 条；原词最多 128 字符，译词最多 256 字符。","DeepSeek => DeepSeek\nagent => 智能体\nreasoning => 思考过程","宿主未接收术语表，请更新插件并重启。"],
            "en": ["Glossary","Fix terms for the current target language, one source => translation per line. English matches whole words, ignoring case. Code and paths stay intact. Saving invalidates old translations.","Enable custom entries","Save glossary","Saving…","Glossary saved","Invalid or duplicate source at line {n}. Use source => translation.","Up to 128 entries per language; source up to 128 characters, translation up to 256.","DeepSeek => DeepSeek\n智能体 => AI agent\n思考过程 => reasoning","The Host did not accept the glossary. Update the plugin and restart."],
            "ja": ["用語集","対象言語の訳語を固定します。1 行に 原語 => 訳語。英単語は大文字小文字を区別せず単語全体に一致します。コードとパスは変更しません。保存時に旧訳のキャッシュを無効化します。","カスタム用語を有効化","用語集を保存","保存中…","用語集を保存しました","{n} 行目の形式または原語の重複を確認してください。原語 => 訳語 を使用します。","各言語 128 件まで。原語は 128 文字、訳語は 256 文字まで。","DeepSeek => DeepSeek\nagent => エージェント\nreasoning => 推論","Host が用語集を受け付けませんでした。プラグインを更新して再起動してください。"],
            "ko": ["용어집","현재 대상 언어의 번역을 고정합니다. 한 줄에 원문 => 번역을 입력하세요. 영어는 대소문자 구분 없이 단어 전체를 일치시킵니다. 코드와 경로는 유지되며 저장 시 이전 번역 캐시가 무효화됩니다.","사용자 용어 사용","용어집 저장","저장 중…","용어집을 저장했습니다","{n}번째 줄의 형식이나 중복 원문을 확인하세요. 원문 => 번역 형식을 사용하세요.","언어별 최대 128개. 원문 128자, 번역 256자까지.","DeepSeek => DeepSeek\nagent => 에이전트\nreasoning => 추론","호스트가 용어집을 받지 못했습니다. 플러그인을 업데이트하고 재시작하세요."],
            "es": ["Glosario","Fija términos para el idioma de destino: un original => traducción por línea. Las palabras inglesas se comparan completas sin distinguir mayúsculas. Se conservan código y rutas. Guardar invalida la caché anterior.","Activar entradas propias","Guardar glosario","Guardando…","Glosario guardado","Formato inválido u original duplicado en la línea {n}. Usa original => traducción.","Hasta 128 entradas por idioma; original de 128 caracteres y traducción de 256 como máximo.","DeepSeek => DeepSeek\nagent => agente\nreasoning => razonamiento","El Host no aceptó el glosario. Actualiza el complemento y reinicia."],
            "fr": ["Glossaire","Fixez les termes pour la langue cible : un original => traduction par ligne. Les mots anglais correspondent en entier sans tenir compte de la casse. Code et chemins restent intacts. Enregistrer invalide le cache précédent.","Activer mes entrées","Enregistrer le glossaire","Enregistrement…","Glossaire enregistré","Format incorrect ou original en double à la ligne {n}. Utilisez original => traduction.","128 entrées par langue ; original de 128 caractères et traduction de 256 au maximum.","DeepSeek => DeepSeek\nagent => agent\nreasoning => raisonnement","Le Host a refusé le glossaire. Mettez le plugin à jour et redémarrez."],
            "de": ["Glossar","Begriffe für die Zielsprache festlegen: ein Original => Übersetzung pro Zeile. Englische Wörter werden vollständig ohne Beachtung der Großschreibung erkannt. Code und Pfade bleiben erhalten. Speichern verwirft alte Übersetzungen.","Eigene Einträge aktivieren","Glossar speichern","Wird gespeichert…","Glossar gespeichert","Ungültiges oder doppeltes Original in Zeile {n}. Original => Übersetzung verwenden.","Bis zu 128 Einträge je Sprache; Original bis 128 Zeichen, Übersetzung bis 256.","DeepSeek => DeepSeek\nagent => Agent\nreasoning => Schlussfolgern","Der Host hat das Glossar nicht angenommen. Plugin aktualisieren und neu starten."],
            "ru": ["Глоссарий","Задайте термины для языка перевода: оригинал => перевод, по одному на строку. Английские слова сопоставляются целиком без учёта регистра. Код и пути сохраняются. Сохранение сбрасывает старые переводы.","Включить свои записи","Сохранить глоссарий","Сохранение…","Глоссарий сохранён","Неверный формат или повтор оригинала в строке {n}. Используйте оригинал => перевод.","До 128 записей на язык; оригинал до 128 символов, перевод до 256.","DeepSeek => DeepSeek\nagent => агент\nreasoning => рассуждение","Host не принял глоссарий. Обновите плагин и перезапустите."],
            "pt": ["Glossário","Fixe termos para o idioma de destino: um original => tradução por linha. Palavras inglesas correspondem inteiras sem distinguir maiúsculas. Código e caminhos permanecem intactos. Salvar invalida traduções antigas.","Ativar entradas próprias","Salvar glossário","Salvando…","Glossário salvo","Formato inválido ou original duplicado na linha {n}. Use original => tradução.","Até 128 entradas por idioma; original até 128 caracteres e tradução até 256.","DeepSeek => DeepSeek\nagent => agente\nreasoning => raciocínio","O Host não aceitou o glossário. Atualize o plugin e reinicie."]
        };
        Object.keys(GLOSSARY_TEXT).forEach(function (lang) {
            ["glossaryTitle", "glossaryHint", "glossaryEnabled", "glossarySave", "glossarySaving", "glossarySaved", "glossaryInvalid", "glossaryLimit", "glossaryPlaceholder", "glossaryUnavailable"].forEach(function (key, index) { UI_TEXT[lang][key] = GLOSSARY_TEXT[lang][index]; });
        });

        var BUILTIN_GLOSSARY_TEXT = {
            "zh-CN": ["内置常用技术术语","常用英文 AI、编程术语和产品名，按目标语言提供译法。勾选立即生效，与自定义开关独立。已启用的自定义同名词条优先，额外 128 条额度独立保留。","启用内置词表","查看内置词条（{n} 条）","内置词表已启用，立即生效","内置词表已停用，自定义词条保留","自定义补充"],
            "en": ["Built-in technical glossary","Common English AI/programming terms and product names for each target language. Applies immediately. The two checkboxes work independently; enabled custom terms override matching built-ins and retain 128 extra slots.","Enable built-in glossary","View built-in terms ({n})","Built-in glossary enabled and applied","Built-in glossary disabled; custom entries kept","Custom additions"],
            "ja": ["内蔵の技術用語集","一般的な英語の AI・プログラミング用語と製品名を対象言語に合わせて即時適用します。チェックは独立して動作し、有効なカスタム訳が優先されます。追加枠は別途 128 件です。","内蔵用語集を有効化","内蔵用語を見る（{n} 件）","内蔵用語集を有効化し反映しました","内蔵用語集を無効化しました。カスタム用語は保持されます","カスタム用語の追加"],
            "ko": ["기본 기술 용어집","일반적인 영어 AI·프로그래밍 용어와 제품명을 대상 언어에 맞게 즉시 적용합니다. 두 체크박스는 독립적입니다. 활성화한 사용자 용어가 우선하고 추가 한도 128개는 별도입니다.","기본 용어집 사용","기본 용어 보기 ({n}개)","기본 용어집을 켜고 적용했습니다","기본 용어집을 껐습니다. 사용자 용어는 유지됩니다","사용자 용어 추가"],
            "es": ["Glosario técnico integrado","Términos ingleses comunes de IA, programación y productos para cada idioma. Aplicación inmediata. Las casillas son independientes; las entradas propias activadas tienen prioridad y 128 espacios adicionales.","Activar glosario integrado","Ver términos integrados ({n})","Glosario integrado activado y aplicado","Glosario integrado desactivado; se conservan las entradas propias","Entradas propias"],
            "fr": ["Glossaire technique intégré","Termes anglais courants d’IA, de programmation et produits pour chaque langue. Application immédiate. Les cases sont indépendantes ; vos entrées actives sont prioritaires et gardent 128 places supplémentaires.","Activer le glossaire intégré","Voir les termes intégrés ({n})","Glossaire intégré activé et appliqué","Glossaire intégré désactivé ; vos entrées sont conservées","Ajouts personnels"],
            "de": ["Integriertes technisches Glossar","Gängige englische KI- und Programmierbegriffe sowie Produktnamen je Zielsprache. Gilt sofort. Die Kästchen sind unabhängig; aktive eigene Begriffe haben Vorrang und 128 zusätzliche Plätze.","Integriertes Glossar aktivieren","Integrierte Begriffe ansehen ({n})","Integriertes Glossar aktiviert und angewendet","Integriertes Glossar deaktiviert; eigene Einträge bleiben erhalten","Eigene Ergänzungen"],
            "ru": ["Встроенный технический глоссарий","Английские термины ИИ, программирования и названия продуктов для языка перевода. Применяется сразу. Флажки независимы; включённые свои записи приоритетны и имеют ещё 128 мест.","Включить встроенный глоссарий","Посмотреть встроенные термины ({n})","Встроенный глоссарий включён и применён","Встроенный глоссарий отключён; ваши записи сохранены","Собственные дополнения"],
            "pt": ["Glossário técnico integrado","Termos comuns em inglês de IA, programação e produtos por idioma. Aplicação imediata. As caixas são independentes; suas entradas ativas têm prioridade e 128 espaços adicionais.","Ativar glossário integrado","Ver termos integrados ({n})","Glossário integrado ativado e aplicado","Glossário integrado desativado; suas entradas foram mantidas","Entradas próprias"]
        };
        Object.keys(BUILTIN_GLOSSARY_TEXT).forEach(function (lang) {
            ["glossaryBuiltinTitle", "glossaryBuiltinHint", "glossaryBuiltinEnabled", "glossaryBuiltinPreview", "glossaryBuiltinOn", "glossaryBuiltinOff", "glossaryCustom"].forEach(function (key, index) { UI_TEXT[lang][key] = BUILTIN_GLOSSARY_TEXT[lang][index]; });
        });

        var GLOSSARY_EDIT_TEXT = {
            "zh-CN": ["自定义词条已启用，立即生效", "自定义词条已停用，已填内容保留", "有未保存的修改，请点击“保存术语表”", "还有 {n} 种语言的词条未保存，请切回对应语言保存"],
            "en": ["Custom entries enabled and applied", "Custom entries disabled; your text is kept", "Unsaved changes. Click Save glossary.", "Unsaved entries in {n} other languages. Switch back to save them."],
            "ja": ["カスタム用語を有効化し反映しました", "カスタム用語を無効化しました。内容は保持されます", "未保存の変更があります。「用語集を保存」をクリックしてください。", "他の {n} 言語に未保存の用語があります。言語を戻して保存してください。"],
            "ko": ["사용자 용어를 켜고 적용했습니다", "사용자 용어를 껐습니다. 내용은 유지됩니다", "저장하지 않은 변경 사항이 있습니다. 용어집 저장을 누르세요.", "다른 {n}개 언어에 저장하지 않은 용어가 있습니다. 해당 언어로 돌아가 저장하세요."],
            "es": ["Entradas propias activadas", "Entradas propias desactivadas; se conserva el texto", "Hay cambios sin guardar. Pulsa Guardar glosario.", "Hay entradas sin guardar en otros {n} idiomas. Vuelve a ellos para guardarlas."],
            "fr": ["Vos entrées sont activées et appliquées", "Vos entrées sont désactivées ; le texte est conservé", "Modifications non enregistrées. Cliquez sur Enregistrer le glossaire.", "Des entrées restent à enregistrer dans {n} autres langues. Revenez-y pour les enregistrer."],
            "de": ["Eigene Einträge aktiviert und angewendet", "Eigene Einträge deaktiviert; der Text bleibt erhalten", "Ungespeicherte Änderungen. Klicken Sie auf Glossar speichern.", "Ungespeicherte Einträge in {n} anderen Sprachen. Zum Speichern zurückwechseln."],
            "ru": ["Свои записи включены и применены", "Свои записи отключены; текст сохранён", "Есть несохранённые изменения. Нажмите «Сохранить глоссарий».", "Есть несохранённые записи ещё для {n} языков. Вернитесь к ним для сохранения."],
            "pt": ["Entradas próprias ativadas e aplicadas", "Entradas próprias desativadas; o texto foi mantido", "Há alterações não salvas. Clique em Salvar glossário.", "Há entradas não salvas em outros {n} idiomas. Volte a eles para salvar."]
        };
        Object.keys(GLOSSARY_EDIT_TEXT).forEach(function (lang) {
            ["glossaryCustomOn", "glossaryCustomOff", "glossaryUnsaved", "glossaryOtherUnsaved"].forEach(function (key, index) { UI_TEXT[lang][key] = GLOSSARY_EDIT_TEXT[lang][index]; });
        });

		const GLOSSARY_LANGUAGES = ['zh-CN', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt']
		const GLOSSARY_LIMIT = 128

		function glossaryError(code, line = 1) {
		  return Object.assign(new Error('Invalid glossary configuration: ' + code + ' at line ' + line), { code: 'GLOSSARY_' + code, line })
		}

		function validateGlossaryEntries(entries) {
		  if (!Array.isArray(entries)) throw glossaryError('FORMAT')
		  if (entries.length > GLOSSARY_LIMIT) throw glossaryError('LIMIT', GLOSSARY_LIMIT + 1)
		  const seen = new Set()
		  return entries.map((entry, index) => {
		    if (!entry || typeof entry.source !== 'string' || typeof entry.target !== 'string') throw glossaryError('FORMAT', index + 1)
		    const source = entry.source.trim(), target = entry.target.trim()
		    if (!source || !target || source.includes('=>') || /[\x00-\x1f\x7f]/.test(source + target)) throw glossaryError('FORMAT', index + 1)
		    if (source.length > 128 || target.length > 256) throw glossaryError('LIMIT', index + 1)
		    const key = source.toLowerCase()
		    if (seen.has(key)) throw glossaryError('DUPLICATE', index + 1)
		    seen.add(key)
		    return { source, target }
		  })
		}

		/** One literal source => target pair per nonblank line; user text is never a regex. */
		function parseGlossaryText(text) {
		  const entries = [], lines = []
		  String(text).split(/\r?\n/).forEach((line, index) => {
		    if (!line.trim()) return
		    const separator = line.indexOf('=>')
		    if (separator < 0) throw glossaryError('FORMAT', index + 1)
		    entries.push({ source: line.slice(0, separator), target: line.slice(separator + 2) })
		    lines.push(index + 1)
		  })
		  try { return validateGlossaryEntries(entries) }
		  catch (error) { if (lines[error.line - 1]) error.line = lines[error.line - 1]; throw error }
		}

		function serializeGlossary(entries) {
		  return (entries || []).map(entry => entry.source + ' => ' + entry.target).join('\n')
		}

		/** Validate only fields supplied by the configuration editor; keep other languages. */
		function normalizeGlossaryPatch(value) {
		  if (!value || typeof value !== 'object' || Array.isArray(value)) throw glossaryError('FORMAT')
		  const result = {}
		  if (value.enabled !== undefined) {
		    if (typeof value.enabled !== 'boolean') throw glossaryError('FORMAT')
		    result.enabled = value.enabled
		  }
		  if (value.builtin !== undefined) {
		    if (typeof value.builtin !== 'boolean') throw glossaryError('FORMAT')
		    result.builtin = value.builtin
		  }
		  if (value.entries !== undefined) {
		    if (!value.entries || typeof value.entries !== 'object' || Array.isArray(value.entries)) throw glossaryError('FORMAT')
		    result.entries = {}
		    for (const [language, entries] of Object.entries(value.entries)) {
		      if (!GLOSSARY_LANGUAGES.includes(language)) throw glossaryError('LANGUAGE')
		      result.entries[language] = validateGlossaryEntries(entries)
		    }
		  }
		  return result
		}

		var mem = new Map();
		// Translation cache persisted to localStorage so switching sessions or
		// refreshing a page reuses prior results instead of re-translating every
		// historical message (which wedged the UI when the local model was slow,
		// 2026-08-26). In-memory map is the fast path; localStorage is the
		// durable cross-session floor.
		var MEM_KEY = "dsh-xlate-cache:v6:";
        // Discard unchecked translations from older versions; retain preferences.
        try {
          var legacyKeys = [];
          for (var cacheIndex = 0; cacheIndex < localStorage.length; cacheIndex++) {
            var cacheKey = localStorage.key(cacheIndex);
            if (cacheKey && cacheKey.indexOf("dsh-xlate-cache:") === 0 && cacheKey.indexOf(MEM_KEY) !== 0) legacyKeys.push(cacheKey);
          }
          legacyKeys.forEach(function (key) { localStorage.removeItem(key); });
        } catch (error) { /* Storage may be unavailable in private browsing. */ }
		function cacheMemGet(key) {
			var v = mem.get(key);
			if (v !== undefined) {
				if (v.ok === false) {
					if (Date.now() < v.retryAt) return v;
					mem.delete(key);
					return undefined;
				}
				if (v.ok && !v.skipped && translationLanguageError(v.text, key.split("|")[0], v.glossaryTargets)) {
					mem.delete(key);
					try { localStorage.removeItem(MEM_KEY + key); } catch (e) {}
					return undefined;
				}
				return v;
			}
			try {
				var lv = localStorage.getItem(MEM_KEY + key);
				if (lv !== null) {
					var parsed = JSON.parse(lv);
					if (parsed && parsed.ok) {
						if (!parsed.skipped && translationLanguageError(parsed.text, key.split("|")[0], parsed.glossaryTargets)) {
							localStorage.removeItem(MEM_KEY + key);
							return undefined;
						}
						mem.set(key, parsed); return parsed;
					}
				}
			} catch (e) {}
			return undefined;
		}
		// The persisted cache is bounded on purpose: one localStorage key per
		// translated text would otherwise grow forever, and once the origin quota
		// is full every OTHER localStorage writer in this app fails silently too —
		// including this plugin's own settings. Entries carry `at` so the prune
		// can drop the oldest ones first (2026-09-11).
		var LS_CACHE_MAX = 300;
		var cacheWrites = 0;
		function pruneCache() {
			try {
				var keys = [];
				for (var i = 0; i < localStorage.length; i++) {
					var k = localStorage.key(i);
					if (k && k.indexOf(MEM_KEY) === 0) keys.push(k);
				}
				if (keys.length <= LS_CACHE_MAX) return;
				var rows = keys.map(function (k) {
					var at = 0;
					try {
						var v = JSON.parse(localStorage.getItem(k) || "null");
						if (v && typeof v.at === "number") at = v.at;
					} catch (e) {}
					return { k: k, at: at };
				});
				rows.sort(function (a, b) { return a.at - b.at; });
				for (var j = 0; j < rows.length - LS_CACHE_MAX; j++) localStorage.removeItem(rows[j].k);
			} catch (e) {}
		}
		function cacheMemSet(key, entry) {
			if (entry && entry.ok && !entry.skipped && translationLanguageError(entry.text, key.split("|")[0], entry.glossaryTargets)) {
				mem.delete(key);
				try { localStorage.removeItem(MEM_KEY + key); } catch (e) {}
				return;
			}
			mem.set(key, entry);
			if (mem.size > 800) mem.delete(mem.keys().next().value);
			if (entry && !entry.ok) return;
			try {
				var stamped = entry && typeof entry === "object" ? Object.assign({ at: Date.now() }, entry) : entry;
				localStorage.setItem(MEM_KEY + key, JSON.stringify(stamped));
				cacheWrites++;
				if (cacheWrites % 20 === 0) pruneCache();
			} catch (e) {}
		}
		var pend = new Map();
		var stats = { ok: 0, fail: 0, lastError: null, lastProvider: null, lastModel: null };

        var activeNamespace = "";
        var activeCompletedNamespace = "";
        var compatibleNamespaces = [];
        var activeOfficialEnabled = false;
        var contextTask = null;
        var contextSequence = 0;
        function acceptTranslationContext(value, sequence) {
            if (!value || typeof value.cacheNamespace !== "string" || !value.cacheNamespace) throw new Error("Translation context is unavailable");
            if (sequence !== undefined && sequence !== contextSequence) return false;
            if (sequence === undefined) contextSequence++;
            var changed = activeNamespace !== value.cacheNamespace;
            var completedNamespace = value.completedCacheNamespace || value.cacheNamespace;
            if (completedNamespace !== activeCompletedNamespace) {
                compatibleNamespaces = [];
            } else if (changed && activeNamespace) {
                // Reuse v6 entries from verified revisions before a checkbox change.
                compatibleNamespaces = [activeNamespace].concat(compatibleNamespaces.filter(function (id) {
                    return id !== activeNamespace;
                })).slice(0, 8);
            }
            activeNamespace = value.cacheNamespace;
            activeCompletedNamespace = completedNamespace;
            activeOfficialEnabled = value.officialEnabled === true;
            if (changed) { mem.clear(); pend.clear(); }
            if (typeof store !== "undefined") store.set({ contextKnown: true, contextError: false, officialEnabled: value.officialEnabled === true,
                cacheNamespace: activeNamespace, cacheRevision: store.cacheRevision + (changed ? 1 : 0) });
            return true;
        }
        function refreshTranslationContext() {
            if (contextTask) return contextTask;
            var sequence = ++contextSequence;
            var task = fetchWithTimeout("/_xlate/context", { method: "GET" }, 10000, readJsonResponse).catch(function (error) {
                if (error.name !== "TimeoutError") throw error;
                // The sanitized settings response carries the same authoritative context.
                return fetchWithTimeout("/_xlate/config", { method: "GET" }, 3000, readJsonResponse);
            }).then(function (value) {
                if (!acceptTranslationContext(value, sequence)) return { cacheNamespace: activeNamespace, officialEnabled: activeOfficialEnabled };
                return value;
            });
            contextTask = task;
            task.then(function () { if (contextTask === task) contextTask = null; }, function () { if (contextTask === task) contextTask = null; });
            return task;
        }
        function translationCacheKey(text, target, namespace) { return target + "|" + (namespace || activeNamespace) + "|" + fnv(text); }
        function readCachedTranslation(text, target) {
            var strict = cacheMemGet(translationCacheKey(text, target));
            if (activeCompletedNamespace === activeNamespace) return strict;
            var key = translationCacheKey(text, target, activeCompletedNamespace);
            var completed = cacheMemGet(key);
            if (!completed) {
                completed = strict && strict.ok ? strict : undefined;
                for (var i = 0; !completed && i < compatibleNamespaces.length; i++) {
                    var candidate = cacheMemGet(translationCacheKey(text, target, compatibleNamespaces[i]));
                    if (candidate && candidate.ok) completed = candidate;
                }
                if (completed) cacheMemSet(key, completed);
            }
            return completed ? Object.assign({}, completed, { cacheNamespace: activeNamespace }) : strict;
        }

		var providerChecks = {};
		var providerTestSequence = Object.create(null);
		var statusListeners = new Set();
		function providerFingerprint(p) {
			return fnv(JSON.stringify({ type: p.type, baseURL: p.baseURL, model: p.model, apiKeyEnv: p.apiKeyEnv, apiKeyRef: p.apiKeyRef,
				apiKey: p.source === "dsh" || p.apiKeyEnv ? undefined : p.apiKey }));
		}
		function recordCheck(id, ok, model, signature) {
			providerChecks[id] = { ok: ok, model: model || null, signature: signature };
			statusListeners.forEach(function (notify) { notify(); });
		}
		// Diagnostic ledger surfaced in the settings panel (2026-08-24): bundle
		// version, apply execution, per-slot registration outcome, current lang.
		var diag = { version: "v5-mode", applied: false, lang: "?", slots: {}, lastLangChange: 0 };

		function fnv(s) {
			var h = 0x811c9dc5;
			for (var i = 0; i < s.length; i++) {
				h ^= s.charCodeAt(i);
				h = Math.imul(h, 0x01000193) >>> 0;
			}
			return h.toString(36) + "." + s.length.toString(36);
		}

		// Inlined from text.js for the standalone client bundle; parity is tested.
		// Code spans keep their exact source offsets so neither translation nor batching
		// needs placeholders that a provider could translate, remove, or reorder.
		// Code spans keep their exact source offsets so neither translation nor batching
		// needs placeholders that a provider could translate, remove, or reorder.
		function protectedTextParts(text, nestedLists = true) {
		  const parts = []
		  let proseStart = 0
		  let cursor = 0
		  function protect(start, end, complete) {
		    if (start > proseStart) parts.push({ text: text.slice(proseStart, start), start: proseStart, end: start, code: false, complete: true })
		    parts.push({ text: text.slice(start, end), start, end, code: true, complete })
		    proseStart = end
		    cursor = end
		  }
		  function lineEnd(start) {
		    const newline = text.indexOf('\n', start)
		    return newline < 0 ? text.length : newline + 1
		  }
		  const item = /^([\t ]*)(?:[-+*]|([0-9]{1,9})[.)])[\t ]+(?=\S)/
		  // A tab runs to the next tab stop of 4 columns.
		  const width = value => [...value].reduce((column, char) => column + (char === '\t' ? 4 - column % 4 : 1), 0)
		  // More than 4 columns behind a marker make the text a code block inside the item, whose
		  // content then starts one column behind the marker.
		  const wide = value => width(value) - width(value.trimEnd()) > 4
		  // The list items open above the current line, as the columns where their content starts,
		  // and whether a paragraph is open there. A line inside an open item measures from its content.
		  const openItems = []
		  let openParagraph = false
		  // CommonMark HTML blocks as [start, end]. A line of an open block is verbatim, so it is no list
		  // item whatever it looks like. The end can sit on the start line, the last two kinds end at a
		  // blank line, and only the last kind cannot interrupt a paragraph.
		  const htmlBlocks = [
		    [/^<(?:pre|script|style|textarea)(?:[\t >]|$)/i, /<\/(?:pre|script|style|textarea)>/i],
		    [/^<!--/, /-->/],
		    [/^<\?/, /\?>/],
		    [/^<![a-z]/i, />/],
		    [/^<!\[CDATA\[/, /\]\]>/],
		    [/^<\/?(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul)(?:[\t ]|\/?>|$)/i, /^\s*$/],
		    [/^<(?:(?!(?:pre|script|style|textarea)[\t />])[a-z][a-z\d-]*(?:[\t ]+[a-z_:][\w.:-]*(?:[\t ]*=[\t ]*(?:[^\s"'=<>`]+|'[^']*'|"[^"]*"))?)*[\t ]*\/?|\/[a-z][a-z\d-]*[\t ]*)>$/i, /^\s*$/],
		  ]
		  const markers = /^[\t ]*(?:(?:>|[-+*][\t ]|[0-9]{1,9}[.)][\t ])[\t ]*)*/
		  const htmlBlock = (content, paragraph) => htmlBlocks.slice(0, paragraph ? -1 : undefined).find(([start]) => start.test(content))
		  // The walk below can miss a block: a code span or a fence swallows its opening line, or a tag it
		  // takes for a block does. So a plain scan, with no state but the blocks it saw open, marks the
		  // lines any block could hold. It overshoots, and a list line it marks stays code, as on base.
		  // Fences pair as CommonMark pairs them, so an opener without a closer marks the rest of the text.
		  // The rest is also marked from a line left of an open fence, which can end the item that holds it,
		  // and from a fence the parser's pairing says nothing about: one in a quote, which ends with the
		  // quote, one behind a number other than 1, which can be plain paragraph text, and one in an HTML
		  // block, which is no fence. A block opened inside a fence that holds is just text.
		  const plainBlockLines = new Set()
		  if (nestedLists) {
		    const open = new Set()
		    let fence = null
		    let unsure = false
		    for (let start = 0, end; start < text.length; start = end) {
		      end = lineEnd(start)
		      if (unsure || fence || open.size) plainBlockLines.add(start)
		      if (unsure) continue
		      const line = text.slice(start, end)
		      const lead = line.match(markers)[0]
		      const content = line.slice(lead.length).trim()
		      const column = width(line.match(/^[\t ]*/)[0])
		      const run = /^(?:`{3,}(?=[^`]*$)|~{3,})/.exec(content)
		      if (fence) {
		        if (line.trim() && column < fence.column) unsure = true
		        else if (run && run[0] === content && !lead.trim() && content[0] === fence.char && content.length >= fence.size && (fence.column ? column === fence.column : column < 4)) fence = null
		        continue
		      }
		      if (run) {
		        // A top-level quote can be bounded when each fence line belongs to it,
		        // and a blank line separates its explicit closer from the next block.
		        if (!open.size && /^ {0,3}> ?$/.test(lead)) {
		          const quoteLine = /^ {0,3}> ?([^\r\n]*)\r?\n?$/
		          const close = new RegExp('^ {0,3}' + run[0][0] + '{' + run[0].length + ',}[\\t ]*$')
		          for (let at = end; at < text.length;) {
		            const next = lineEnd(at)
		            const inside = quoteLine.exec(text.slice(at, next))
		            if (!inside || /^ {0,3}>/.test(inside[1])) break
		            if (close.test(inside[1])) {
		              if (next === text.length || /^[\t ]*\r?\n$/.test(text.slice(next, lineEnd(next)))) {
		                for (let held = start; held < next; held = lineEnd(held)) plainBlockLines.add(held)
		                end = next
		              }
		              break
		            }
		            at = next
		          }
		          if (end !== lineEnd(start)) continue
		        }
		        if (/>|[02-9]|[0-9]{2}/.test(lead) || open.size) unsure = true
		        else fence = { column: width(lead), char: content[0], size: run[0].length }
		        continue
		      }
		      const closed = [...open].filter(close => close.test(line))
		      closed.forEach(close => open.delete(close))
		      // The closing tag that ends a block is no block of its own.
		      const block = htmlBlock(content, closed.length > 0)
		      if (block && !block[1].test(content)) open.add(block[1])
		    }
		  }
		  // The open HTML block and the column of the item that holds it: a line left of that column closes
		  // the item and with it the block. htmlEnd is where the last verbatim line of any block ends.
		  let html = null
		  let htmlEnd = 0
		  function openHtml(content, column, paragraph) {
		    const block = htmlBlock(content, paragraph)
		    if (!block) return false
		    html = block[1].test(content) ? null : { end: block[1], column }
		    openParagraph = false
		    return true
		  }
		  function trackBlocks(line) {
		    if (!line.trim()) { openParagraph = false; if (html && html.end.test(line)) html = null; return }
		    const column = width(line.match(/^[\t ]*/)[0])
		    if (html && column >= html.column) {
		      if (html.end.test(line)) html = null
		      htmlEnd = cursor + line.length
		      return
		    }
		    html = null
		    const held = openItems.filter(start => start <= column).length
		    const depth = column - (openItems[held - 1] || 0)
		    const marker = depth < 4 && line.match(item)
		    if (depth < 4 && /^[\t ]*(?:#{1,6}(?:[\t ]|$)|>|`{3,}|~{3,}|([-*_])[\t ]*(?:\1[\t ]*){2,}$)/.test(line.trimEnd())) {
		      openItems.length = held
		      openParagraph = false
		    } else if (marker && !(openParagraph && held === openItems.length && marker[2] && Number(marker[2]) !== 1)) {
		      // Only a 1 can open an ordered list under a paragraph. Any other number is paragraph text.
		      openItems.length = held
		      openItems.push(wide(marker[0]) ? width(marker[0].trimEnd()) + 1 : width(marker[0]))
		      openParagraph = !wide(marker[0])
		      // The text of an item can open a block, unless a wide gap makes that text code.
		      const lead = line.match(markers)[0]
		      if (openParagraph && !wide(lead)) openHtml(line.slice(lead.length).trim(), width(lead), false)
		    } else if (depth < 4 && openHtml(line.trim(), openItems[held - 1] || 0, openParagraph)) {
		      openItems.length = held
		    } else if (!openParagraph || (held < openItems.length && item.test(line))) {
		      // A list line left of an open item ends that item, whatever it holds.
		      openItems.length = held
		      openParagraph = depth < 4
		    }
		  }
		  // An indented list line is prose only under a list item that stayed prose, and
		  // only while it is not indented far enough to be a code block in the item that holds it.
		  // An indented first line may be the tail of a sentence cut mid-line by a batch.
		  // A space before a tab hides a 4-column indent from the code check below, so nothing
		  // has found that line to be a list item, and a line under it cannot lean on it.
		  // Nor can it lean on a verbatim line of an HTML block, or open or sit in such a block itself.
		  function nestedListItem(start, line) {
		    const current = line.match(item)
		    if (!current || wide(current[0]) || plainBlockLines.has(start) || htmlBlock(line.replace(markers, '').trim())) return false
		    const before = text.slice(0, start).trimEnd()
		    const from = before.lastIndexOf('\n') + 1
		    const parent = before.slice(from).match(item)
		    const last = parts[parts.length - 1]
		    if (!parent || from < htmlEnd || plainBlockLines.has(from) || (from === 0 && parent[1]) || /^ {1,3}\t/.test(parent[1]) || (last && last.start <= from && last.end > from)) return false
		    const column = width(current[1])
		    if (html && column >= html.column) return false
		    return column - (openItems.filter(start => start <= column).pop() || 0) < 4
		  }
		  function technicalSpan(start) {
		    const before = text[start - 1] || ''
		    if (before && /[A-Za-z0-9_\\/]/.test(before)) return 0
		    const rest = text.slice(start)
		    // Quotes are part of a path token only when its prefix is unambiguous.
		    const quoted = rest.match(/^("|'|“)(?:[A-Za-z]:[\\/]|\\\\|~?\/|\.\.?\/)/)
		    if (quoted) {
		      const close = quoted[1] === '“' ? '”' : quoted[1]
		      // The closing quote must be on the same line. Without one the quote stays
		      // prose and the next character can still match the bare path below. While the
		      // line is still open the quote can close, so hold it like an unfinished span.
		      const stop = lineEnd(start)
		      const end = text.slice(start + 1, stop).indexOf(close)
		      return end >= 0 ? end + 2 : text[stop - 1] === '\n' ? 0 : text.length - start
		    }
		    const token = rest.match(/^(?:https?:\/\/|file:\/\/|[A-Za-z]:[\\/]|\\\\|~?\/|\.\.?\/)[^\s<>"'`，。！？；：、]+/)
		      || rest.match(/^[\w@.-]+\.(?:[cm]?js|jsx|tsx?|jsonl?|ya?ml|toml|ini|env|md|py|sh|ps1|cmd|bat|exe|lock|go|rs|cpp|sql|html|css|txt|zstd|png|jpe?g|svg)(?![\w.])/i)
		    if (token) {
		      let value = token[0].replace(/[.,;:!?，。！？；：、]+$/, '')
		      // Keep balanced URL parentheses, but leave Markdown/prose delimiters out.
		      for (const [open, close] of [['(', ')'], ['[', ']'], ['{', '}']]) {
		        while (value.endsWith(close) && value.split(close).length > value.split(open).length) value = value.slice(0, -1)
		      }
		      // Common CJK pairs use a slash as punctuation. Keep path-shaped tokens
		      // and standalone Unicode directory names protected.
		      const left = text.slice(Math.max(0, start - 2), start)
		      if (value.startsWith('/') && !/[.\\/]/.test(value.slice(1).replace(/和\/或|输入\/输出|入力\/出力/g, ''))
		        && ((left.endsWith('输入') && value.startsWith('/输出'))
		          || (left.endsWith('入力') && value.startsWith('/出力'))
		          || (left.endsWith('和') && value.startsWith('/或')))) return 0
		      // Split at a known file extension followed by a prose continuation.
		      // A URL can legally contain the same text as a slug, so keep it whole.
		      if (!/^(?:https?|file):/i.test(value)) {
		        const extension = /\.(?:[cm]?js|jsx|tsx?|jsonl?|ya?ml|toml|ini|env|md|py|sh|ps1|cmd|bat|exe|lock|go|rs|cpp|sql|html|css|txt|zstd|png|jpe?g|svg)(?=(?:然后|接着|并且|之后|後に|してから)[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]{2,}$)/iu.exec(value)
		        if (extension) value = value.slice(0, extension.index + extension[0].length)
		      }
		      return value.length
		    }
		    const command = rest.match(/^(?:(?:npm|pnpm|yarn)\s+(?:run\s+[\w:.-]+|test|ci|install|build|start)|git\s+(?:status|diff|log|fetch|pull|push|show|branch)|(?:python3?|node)\s+[\w./\\:-]+\.(?:py|[cm]?js))(?=$|[\s.,;:!?，。！？；：、)]|--)(?:[ \t]+(?:--?[\w-]+(?:=[\w./\\:@=-]+)?|--|"[^"\r\n]*"|'[^'\r\n]*'))*/)
		    return command ? command[0].length : 0
		  }
		  while (cursor < text.length) {
		    if (cursor === 0 || text[cursor - 1] === '\n') {
		      const end = lineEnd(cursor)
		      const line = text.slice(cursor, end)
		      // Treat indented/quoted fences conservatively as code as well.
		      const fence = line.match(/^[\t ]*(?:>[\t ]*)*(?:(?:[-+*]|[0-9]+[.)])[\t ]+)?(`{3,}|~{3,})[^\r\n]*(?:\r?\n)?$/)
		      if (fence) {
		        trackBlocks(line)
		        const close = new RegExp('^[\\t ]*(?:>[\\t ]*)*' + fence[1][0] + '{' + fence[1].length + ',}[\\t ]*(?:\\r?\\n)?$')
		        let stop = end
		        let complete = false
		        while (stop < text.length) {
		          const next = lineEnd(stop)
		          if (close.test(text.slice(stop, next))) { stop = next; complete = true; break }
		          stop = next
		        }
		        protect(cursor, stop, complete)
		        continue
		      }
		      // nestedLists is off for a client that batches without regard to them, as handleTranslate explains.
		      const indentedCode = /^(?: {4}|\t)/.test(line) && !(nestedLists && nestedListItem(cursor, line))
		      trackBlocks(line)
		      if (indentedCode) {
		        protect(cursor, end, end < text.length || line.endsWith('\n'))
		        continue
		      }
		      const shellLine = /^(?:\$\s*)?(?:(?:npm|pnpm|yarn)\s+(?:run|test|ci|install|add|remove|uninstall|build|start)\b|git\s+(?:status|diff|log|fetch|pull|push|show|branch|checkout|switch|commit|add)\b|(?:curl|wget)\s+-)/.test(line)
		      if (shellLine && !/\b(?:and|then|before|after|because|please|shows|prints|returns|failed|succeeded|should|will|can|is|are)\b/.test(line)) {
		        protect(cursor, end, end < text.length || line.endsWith('\n'))
		        continue
		      }
		    }
		    if (text[cursor] === '`') {
		      let slashes = 0
		      for (let i = cursor - 1; i >= 0 && text[i] === '\\'; i--) slashes++
		      if (slashes % 2) { cursor++; continue }
		      let after = cursor + 1
		      while (text[after] === '`') after++
		      const size = after - cursor
		      let next = after
		      let stop = text.length
		      let complete = false
		      while ((next = text.indexOf('`', next)) >= 0) {
		        let end = next + 1
		        while (text[end] === '`') end++
		        if (end - next === size) { stop = end; complete = true; break }
		        next = end
		      }
		      // An unfinished streaming code span must not expose its body as prose.
		      protect(cursor, stop, complete)
		      continue
		    }
		    const technicalLength = technicalSpan(cursor)
		    if (technicalLength) {
		      protect(cursor, cursor + technicalLength, true)
		      continue
		    }
		    cursor++
		  }
		  if (proseStart < text.length) parts.push({ text: text.slice(proseStart), start: proseStart, end: text.length, code: false, complete: true })
		  return parts
		}

		function isCjk(code) {
			return (code >= 0x3400 && code <= 0x4dbf) || (code >= 0x4e00 && code <= 0x9fff)
				|| (code >= 0xf900 && code <= 0xfaff) || (code >= 0x20000 && code <= 0x2ffff)
				|| (code >= 0x3000 && code <= 0x303f) || (code >= 0xff00 && code <= 0xffef)
				|| (code >= 0x3040 && code <= 0x30ff) || (code >= 0x31f0 && code <= 0x31ff);
		}
		function isLatin(code) { return (code >= 0x41 && code <= 0x5a) || (code >= 0x61 && code <= 0x7a); }
		function cjkRatio(text) {
			var c = 0, l = 0;
			for (var i = 0; i < text.length; i++) {
				var code = text.codePointAt(i);
				if (code === undefined) continue;
				if (isCjk(code)) c++;
				else if (isLatin(code)) l++;
				else if (code > 0xffff) i++;
			}
			var total = c + l;
			return total === 0 ? 0 : c / total;
		}
		function isCodeOnlyLine(line) {
			if (/^(?:let(?:['’]s|\s+(?:me|us))|for\s+(?:the|this|now)|if\s+(?:we|you|the|this))\b/i.test(line)
			  && !/[{};|&<>]/.test(line) && (line.match(/[A-Za-z]+/g) || []).length >= 5) return false
			return /^(?:[$>#]\s*)?(?:(?:npm|pnpm|yarn|bun|npx|node|git|cd|curl|pwsh|reg)\b|(?:const|let|var|import|export|function|class|return|if|for|while|async|await)\b|[\[{(]|['"]?[\w.-]+['"]?\s*(?:[:=]|=>)|[\w$.]+\s*\(|(?:[~./][\w@~./-]*|[\w.-]+\/[\w@~./-]+)(?::\d+)?$)/.test(line);
		}
		function hasProse(text) {
			var outside = protectedTextParts(text).filter(function (part) { return !part.code; }).map(function (part) { return part.text; }).join(" ")
				.replace(/https?:\/\/\S+/g, " ");
			var lines = outside.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
			if (lines.length === 0) return false;
			if (!/\p{L}/u.test(outside)) return false
			for (var j = 0; j < lines.length; j++) if (!isCodeOnlyLine(lines[j])) return true;
			return false;
		}
		// Decide from prose, not paths, identifiers, or structured payloads (#10).
		function proseForDetection(text) {
		  let prose = protectedTextParts(text).filter(function (part) { return !part.code; }).map(function (part) { return part.text; }).join(' ')
		    .replace(/https?:\/\/[^\s<>]+/g, ' ')
		    .replace(/\b[A-Za-z]:[\\/][^\s"'`,;，。；！？、)}\]]*/g, ' ')
		    .replace(/(^|\s)\/(?:[^\s"'`,;，。；！？、)}\]]+)/g, '$1 ')
		    .replace(/\b[A-Za-z_][A-Za-z0-9_]*(?:[._-][A-Za-z0-9_]+)+\b/g, ' ')
		    .replace(/\b(?:[a-z]+(?:[A-Z][a-z0-9]*)+|(?:[A-Z][a-z0-9]+){2,})\b/g, ' ')
		  // Peel nested JSON objects/arrays while retaining the surrounding sentence.
		  for (let n = 0; n < 8; n++) {
		    const next = prose.replace(/\{[^{}]*\}|\[[^\[\]]*\]/g, ' ')
		    if (next === prose) break
		    prose = next
		  }
		  return prose.split('\n').filter(line => !isCodeOnlyLine(line.trim())).join('\n')
		}

		// Common, unambiguous script differences. Do not classify 著作 or 乾隆 as
		// Traditional merely because their characters also occur in Traditional text.
		const TRADITIONAL_CUES = /[體國學習語說話讀寫書門關開閉問題對應該會來個這們現適內動機時間點種業專產麼樣覺還過讓實處變數據檔項設備預載轉換頁顯錯誤啟選擇測試驗證優勢遲遠連線網絡碼識別簡愛認記錄號標簽類義傳統續進達結終經濟質單雙復雜編輯緩執資務報費雲電腦軟運維護裝發獲檢詢齊狀態夠無從與為萬億兩階異約強導熱涼庫歷閱覽圖組織練譯確懷勵辦參見聽觀視頻聲頭臉腳筆紙長東風華龍馬鳥魚車飛輪鐵錢銀鎖鍵針鐘條樹葉買賣幫並僅幾眾減總慶興蓮澤淨歡樂討論講訂計許詞誠請謝諾議評斷勝負責敗準獨難際隱瀏劉慮兒憂]/
		const SIMPLIFIED_CUES = /[体国学习语说话读写书门关开闭问题对应该会来个这们现适内动机时间点种业专产么样觉还过让实处变数据档项设备预载转换页显错误启选择测试验证优势迟远连线网络码识别简爱认记录号标签类义传统续进达结终经济质单双复杂编辑缓执资务报费云电脑软运维护装发获检询齐状态够无从与为万亿两阶异约强导热凉库历阅览图组织练译确怀励办参见听观视频声头脸脚笔纸长东风华龙马鸟鱼车飞轮铁钱银锁键针钟条树叶买卖帮并仅几众减总庆兴莲泽净欢乐讨论讲订计许词诚请谢诺议评断胜负责败准独难际隐浏刘虑儿忧]/
		function needsTranslate(text, target) {
		  if (!text || !text.trim() || !hasProse(text)) return false
		  const tag = String(target || '').trim().replace(/_/g, '-')
		  if (!/^zh(?:-|$)/i.test(tag)) return true
		  const prose = proseForDetection(text)
		  if (!prose.trim()) return false
		  if (/[\u3040-\u30ff\u31f0-\u31ff\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/.test(prose)) return true
		  // English prose may quote Chinese; quoted samples are not its main language.
		  const unquoted = prose.replace(/"[^"\n]*"|“[^”\n]*”|「[^」\n]*」|『[^』\n]*』/g, ' ')
		    .replace(/(^|[\s([{])'[^'\n]*'/g, '$1 ')
		  const languageProse = /\p{L}/u.test(unquoted) ? unquoted : prose
		  if (cjkRatio(languageProse) < 0.3) return true
		  const traditionalTarget = !/(?:^|-)hans(?:-|$)/i.test(tag) && /(?:^|-)(?:hant|tw|hk|mo)(?:-|$)/i.test(tag)
		  return (traditionalTarget ? SIMPLIFIED_CUES : TRADITIONAL_CUES).test(prose)
		}
		// Reject only clear mismatches. Script-neutral fragments, names and short
		// ambiguous text are deliberately allowed; this is not a full language ID model.
		function translationLanguageError(text, target, glossaryTargets) {
		  if (typeof text !== 'string' || !text.trim()) return 'translation language mismatch: empty output'
		  if (Array.isArray(glossaryTargets)) {
		    for (const term of glossaryTargets) if (typeof term === 'string' && term) text = text.split(term).join(' ')
		  }
		  const tag = String(target || '').trim().replace(/_/g, '-').split('-')[0].toLowerCase()
		  if (!['zh', 'ja', 'ko', 'ru', 'en', 'es', 'fr', 'de', 'pt'].includes(tag)) return null
		  const prose = proseForDetection(text)
		  const unquoted = prose.replace(/"[^"\n]*"|“[^”\n]*”|「[^」\n]*」|『[^』\n]*』/g, ' ')
		  const sample = /\p{L}/u.test(unquoted) ? unquoted : prose
		  const count = re => (sample.match(re) || []).length
		  const han = count(/\p{Script=Han}/gu), kana = count(/[\u3040-\u30ff\u31f0-\u31ff]/g)
		  const hangul = count(/\p{Script=Hangul}/gu), cyrillic = count(/\p{Script=Cyrillic}/gu)
		  const latin = count(/\p{Script=Latin}/gu)
		  const total = han + kana + hangul + cyrillic + latin
		  if (!total) return null
		  const wrong = language => 'translation language mismatch: expected ' + target + ', got ' + language
		  if (tag !== 'ja' && kana >= 3 && (han + kana) / total > 0.5 && (tag !== 'zh' || kana / (han + kana) > 0.2)) return wrong('Japanese')
		  if (tag !== 'ko' && hangul >= 4 && hangul / total > 0.4) return wrong('Korean')
		  if (tag !== 'ru' && cyrillic >= 4 && cyrillic / total > 0.5) return wrong('Cyrillic prose')
		  if (['en', 'es', 'fr', 'de', 'ru', 'pt'].includes(tag) && han >= 4 && han / total > 0.5) return wrong('Chinese/Japanese prose')
		  if (tag === 'ko' && han >= 8 && !hangul && !kana && han / total > 0.5) return wrong('Chinese/Japanese prose')
		  if (tag === 'ja' && !kana && han >= 8 && count(/[这们说读写书关问应个现时业么样觉过让实处变档项设备页显错误选择测试验证网爱认记号类义传统续进达]/g) >= 3) return wrong('Chinese')
		  const words = sample.toLowerCase().match(/\p{Script=Latin}+/gu) || []
		  const vocabulary = {
		    en: 'the this that these those is are was were will would should could with from because before after please into your have has not and',
		    es: 'el la los las una unos unas para pero porque este esta estos estas está están puede pueden debe deben archivo archivos configuración cambios',
		    fr: 'le la les une des du au aux pour mais parce ceci cela cette ces est sont doit doivent fichier fichiers veuillez avec dans',
		    de: 'der die das den dem des ein eine einer einem einen und ist sind für mit nicht werden wird bitte datei dateien diese',
		    pt: 'o os um uma uns umas não são estão você vocês com para porque isto isso este esta está pode podem deve devem arquivo arquivos configuração alterações verificar antes depois',
		  }
		  const scores = Object.entries(vocabulary).map(([language, list]) => {
		    const known = new Set(list.split(' '))
		    return { language, score: new Set(words.filter(word => known.has(word))).size }
		  }).sort((a, b) => b.score - a.score)
		  if (latin / total > 0.7) {
		    if (['zh', 'ja', 'ko', 'ru'].includes(tag) && words.length >= 4 && scores[0].score >= 2) return wrong(scores[0].language)
		    const expected = scores.find(item => item.language === tag)
		    if (expected && scores[0].language !== tag && scores[0].score >= 4 && scores[0].score >= scores[1].score + 2
		      && scores[0].score >= expected.score + 3) return wrong(scores[0].language)
		  }
		  return null
		}


		function sleepMs(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }

		function fetchWithTimeout(url, opts, ms, read) {
			var ctrl = typeof AbortController === "function" ? new AbortController() : null;
			var options = Object.assign({}, opts, ctrl ? { signal: ctrl.signal } : {});
			var timer;
			var request = Promise.resolve().then(function () { return fetch(url, options); }).then(read);
			var timeout = new Promise(function (_, reject) {
				timer = setTimeout(function () {
					if (ctrl) ctrl.abort();
					var error = new Error("Request timed out (" + ms / 1000 + " s)");
					error.name = "TimeoutError";
					reject(error);
				}, ms);
			});
			return Promise.race([request, timeout]).finally(function () { clearTimeout(timer); });
		}

		function readJsonResponse(response) {
			if (!response.ok) throw new Error("HTTP " + response.status);
			return response.json();
		}

		async function hostAttempt(text, target) {
			// The host may first load a local model (up to 120s), then infer or
			// infer for up to 120s, then walk its fallback providers.
			var res = await fetchWithTimeout("/_xlate/translate", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				// ThinkRow keeps every batch safe for a Host that frees nested list lines, and says so here.
				body: JSON.stringify({ text: text, target: target, nestedLists: true })
			}, 300000);
			if (!res.ok) throw new Error("route HTTP " + res.status);
			var j = await res.json();
			if (j && Array.isArray(j.attempts)) j.attempts.forEach(function (attempt) { recordCheck(attempt.provider, attempt.ok, attempt.model, attempt.signature); });
			if (!(j && j.ok)) {
				var error = new Error(j && j.error || "route ok=false");
				if (j && typeof j.retryAt === "number") error.retryAt = j.retryAt;
				throw error;
			}
			var languageError = translationLanguageError(j.text, target, j.glossaryTargets);
			if (!j.skipped && languageError) {
				if (j.providerSignature) recordCheck(j.provider, false, j.model, j.providerSignature);
				var mismatch = new Error(languageError);
				mismatch.retryAt = Date.now() + 30000;
				throw mismatch;
			}
			return j;
		}

        function requestTranslate(text, target) {
            if (!needsTranslate(text, target)) return Promise.resolve({ ok: true, text: text, skipped: true });
            return refreshTranslationContext().then(function (context) {
                if (context.officialEnabled) return { ok: false, text: text, conflict: true };
                var namespace = context.cacheNamespace;
                var key = translationCacheKey(text, target);
                var hit = readCachedTranslation(text, target);
                if (hit !== undefined) return hit;
                var busy = pend.get(key);
                if (busy !== undefined) return busy;
                var job = (async function () {
                    try {
                        var result = null, lastError = null;
                        var backoff = [0, 400];
                        for (var i = 0; i < backoff.length; i++) {
                            if (backoff[i]) await sleepMs(backoff[i]);
                            try { result = await hostAttempt(text, target); break; }
                            catch (error) { lastError = error; if (error && error.retryAt > Date.now()) break; }
                        }
                        if (!result) throw lastError || new Error("Translation unavailable");
                        // Read the Host again before admitting an in-flight result. Another
                        // window may have changed providers while this request was running.
                        var current = await refreshTranslationContext();
                        if (namespace !== current.cacheNamespace || current.officialEnabled || result.cacheNamespace !== namespace) {
                            return { ok: false, text: text, stale: true, retryAt: Date.now() + 1 };
                        }
                        if (result.providerSignature) recordCheck(result.provider, true, result.model, result.providerSignature);
                        stats.ok++; stats.lastError = null; stats.lastProvider = result.provider; stats.lastModel = result.model || null;
                        memSet(translationCacheKey(text, target, activeCompletedNamespace), result);
                        return result;
                    } catch (error) {
                        if (namespace !== activeNamespace) return { ok: false, text: text, stale: true, retryAt: Date.now() + 1 };
                        stats.fail++;
                        stats.lastError = error instanceof Error ? error.message : String(error);
                        var failed = { ok: false, text: text, cacheNamespace: namespace,
                            retryAt: Math.max(Date.now() + 30000, error && error.retryAt || 0) };
                        memSet(key, failed);
                        return failed;
                    }
                })();
                pend.set(key, job);
                job.then(function () { if (pend.get(key) === job) pend.delete(key); }, function () { if (pend.get(key) === job) pend.delete(key); });
                return job;
            }).catch(function () { return { ok: false, text: text, retryAt: Date.now() + 30000 }; });
        }
		function memSet(key, entry) {
			cacheMemSet(key, entry);
		}

		function useXlate(text, enabled, settleMs) {
			var s = useStore();
			var active = !!(enabled && !s.officialEnabled && s.contextKnown && text && text.trim());
			var key = active ? translationCacheKey(text, s.lang) : null;
			var pair = useState(function () {
				var cached = key !== null ? readCachedTranslation(text, s.lang) : undefined;
				return cached ? { key: key, result: cached } : undefined;
			});
			var entry = pair[0] && pair[0].key === key ? pair[0].result : undefined;
			var setEntry = pair[1];
			useEffect(function () {
				if (!active || key === null) { setEntry(undefined); return undefined; }
				var alive = true;
				var timer = null;
				function attempt() {
					if (!alive) return;
					timer = null;
					requestTranslate(text, s.lang).then(function (r) {
						if (!alive) return;
						setEntry({ key: key, result: r });
						if (!(r && r.ok)) timer = setTimeout(attempt, Math.max(1, (r && r.retryAt || Date.now() + 30000) - Date.now()));
					});
				}
				var cached = readCachedTranslation(text, s.lang);
				if (settleMs > 0 && !(cached && cached.ok)) timer = setTimeout(attempt, settleMs);
				else attempt();
				return function () { alive = false; if (timer !== null) clearTimeout(timer); };
			}, [key, active, settleMs]);
			return active && entry && (!entry.cacheNamespace || entry.cacheNamespace === s.cacheNamespace) ? entry : undefined;
		}

		// ------------------------------------------------------------------
		// auto-review denial: translate the reviewer's reason in the approval box
		// ------------------------------------------------------------------
		// DSH's Auto review rejects one tool call and, under the `ask` approval
		// policy, opens the approval composer with a localized prefix plus the
		// reviewer's raw reason — the reviewer writes English. That reason is the
		// text the user must read before choosing "Allow once" or "Reject", and it
		// is official shell UI rather than a conversation node this plugin can
		// shadow, so the rendered card is decorated in place: the original headline
		// stays untouched and the translation is appended below it.
		function autoReviewReason(text) {
			var t = text === null || text === undefined ? "" : String(text).trim();
			if (!t) return null;
			var m = /^Auto review\s+(?:denied this call|拒绝了此调用)\s*[:：]?\s*([\s\S]*)$/i.exec(t);
			var rest = null;
			if (m) rest = m[1];
			if (rest === null) return null;
			rest = rest.replace(/^[\s.。:：]+/, "").trim();
			return rest || null;
		}
		/**
		 * Decorate every rendered approval card whose headline is an Auto review
		 * denial with a translated reason block. Idempotent, self-healing after a
		 * React remount, and a no-op without a DOM (tests, SSR).
		 * @returns disposer for the observer, the timer and every inserted block.
		 */
		function installApprovalReviewTranslation() {
			if (typeof document === "undefined" || !document.documentElement ||
				typeof document.createElement !== "function" ||
				typeof MutationObserver !== "function") return undefined;
			var tracked = [];
			var scanTimer = null;
			var alive = true;
			var observer = null;

			function labels() { return UI_TEXT[store.lang] || UI_TEXT.en; }
			function stateOf(card) {
				for (var i = 0; i < tracked.length; i++) if (tracked[i].card === card) return tracked[i];
				var st = { card: card, headline: null, reason: null, lang: null, generation: 0, done: false, busy: false, attempts: 0, block: null, translation: null, timer: null };
				tracked.push(st);
				return st;
			}
			function removeBlock(st) {
				var block = st.block;
				st.block = null;
				if (block && block.parentNode) block.parentNode.removeChild(block);
			}
			function stop(st) {
				st.generation++;
				st.lang = null;
				st.reason = null;
				if (st.timer !== null) { clearTimeout(st.timer); st.timer = null; }
				removeBlock(st);
				st.busy = false;
			}
			// The panel's body is marked with data-approval-scroll and its first
			// element child is the headline; older shells without the marker fall
			// back to the only leaf <div> whose text is the Auto review prompt.
			function headlineOf(card) {
				var body = card.querySelector ? card.querySelector("[data-approval-scroll]") : null;
				var first = body && body.children && body.children.length ? body.children[0] : null;
				if (first && first.nodeType === 1) return first;
				var divs = card.querySelectorAll ? card.querySelectorAll("div") : [];
				for (var i = 0; i < (divs ? divs.length : 0); i++) {
					var d = divs[i];
					if (d && (!d.children || d.children.length === 0) && autoReviewReason(d.textContent)) return d;
				}
				return null;
			}
			function showBlock(st, translated) {
				var card = st.card, headline = st.headline;
				if (!card || !headline || !headline.parentNode) return;
				removeBlock(st);
				// A stale HMR generation may still own a block on the same card: keep
				// exactly one instead of stacking translations.
				var stale = card.querySelectorAll ? card.querySelectorAll("[data-xl-review-block]") : [];
				for (var s = 0; s < (stale ? stale.length : 0); s++) {
					var old = stale[s];
					if (old && old.parentNode) old.parentNode.removeChild(old);
				}
				var block = document.createElement("div");
				block.className = "xl-review-xlate";
				block.setAttribute("data-xl-review-block", "1");
				var label = document.createElement("span");
				label.className = "xl-review-label";
				label.textContent = labels().reviewReason;
				var text = document.createElement("div");
				text.className = "xl-review-body";
				text.textContent = translated;
				block.appendChild(label);
				block.appendChild(text);
				headline.parentNode.insertBefore(block, headline.nextSibling || null);
				st.block = block;
			}
			function attempt(st) {
				var lang = st.lang, reason = st.reason, generation = st.generation;
				function current() {
					return alive && store.review && store.lang === lang && st.generation === generation &&
						st.card && st.card.isConnected && st.headline && st.headline.isConnected &&
						autoReviewReason(st.headline.textContent) === reason;
				}
				if (!current()) return;
				st.busy = true;
				st.attempts++;
				requestTranslate(reason, lang).then(function (r) {
					if (!current()) return;
					st.busy = false;
					if (r && r.ok && !r.skipped && typeof r.text === "string" && r.text.trim() &&
						r.text.trim() !== reason.trim()) {
						st.done = true;
						st.translation = r.text;
						showBlock(st, r.text);
						return;
					}
					if (r && r.ok) { st.done = true; return; }
					if (st.attempts >= 4) return;
					var delay = 1500;
					try {
						if (r && typeof r.retryAt === "number") delay = Math.max(800, r.retryAt - Date.now());
					} catch (e) {}
					st.timer = setTimeout(function () {
						st.timer = null;
						if (current()) attempt(st);
					}, delay);
				}, function () {
					if (!current()) return;
					st.busy = false;
				});
			}
			function decorate(card) {
				var st = stateOf(card);
				if (!store.review) { stop(st); st.done = false; st.translation = null; return; }
				var headline = headlineOf(card);
				if (!headline) return;
				st.headline = headline;
				var reason = autoReviewReason(headline.textContent);
				if (!reason) { stop(st); st.done = false; st.translation = null; return; }
				// Reuse the shared detector. Script counts cannot identify English:
				// Cyrillic, Hangul and other non-Latin reasons still need translation.
				if (!needsTranslate(reason, store.lang)) { stop(st); st.done = true; st.translation = null; return; }
				if (st.lang === store.lang && st.reason === reason) {
					if (st.block && st.block.parentNode === headline.parentNode) return;
					if (st.busy || st.timer !== null || st.attempts >= 4) return;
					if (st.done) {
						if (st.translation) showBlock(st, st.translation);
						return;
					}
				}
				stop(st);
				st.lang = store.lang;
				st.reason = reason;
				st.done = false;
				st.translation = null;
				st.attempts = 0;
				attempt(st);
			}
			function scan() {
				if (!alive) return;
				var cards = document.querySelectorAll ? document.querySelectorAll("[data-approval-key]") : [];
				var live = [];
				for (var i = 0; i < (cards ? cards.length : 0); i++) {
					var card = cards[i];
					if (!card) continue;
					live.push(card);
					try { decorate(card); } catch (e) {}
				}
				for (var j = tracked.length - 1; j >= 0; j--) {
					if (live.indexOf(tracked[j].card) === -1) { stop(tracked[j]); tracked.splice(j, 1); }
				}
			}
			function schedule() {
				if (!alive || scanTimer !== null) return;
				scanTimer = setTimeout(function () { scanTimer = null; scan(); }, 120);
			}
			// Only mutations that add/remove/touch an approval card matter, so the
			// steady-state cost while messages stream stays a few cheap checks.
			function relevant(records) {
				for (var i = 0; i < (records ? records.length : 0); i++) {
					var r = records[i];
					if (!r) continue;
					var target = r.target && r.target.nodeType === 1 ? r.target : r.target && r.target.parentNode;
					if (target && target.closest && target.closest("[data-approval-key]")) return true;
					var lists = [r.addedNodes, r.removedNodes];
					for (var k = 0; k < lists.length; k++) {
						var nodes = lists[k] || [];
						for (var n = 0; n < nodes.length; n++) {
							var node = nodes[n];
							if (!node || node.nodeType !== 1) continue;
							if (node.getAttribute && node.getAttribute("data-approval-key") !== null) return true;
							if (node.querySelector && node.querySelector("[data-approval-key]")) return true;
						}
					}
				}
				return false;
			}
			if (typeof MutationObserver === "function") {
				observer = new MutationObserver(function (records) { if (relevant(records)) schedule(); });
				observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });
			}
			var unsubscribe = store.subscribe(function () {
				// Invalidate immediately: a response may arrive before the DOM scan.
				for (var i = 0; i < tracked.length; i++) {
					if (!store.review || tracked[i].lang !== store.lang) stop(tracked[i]);
				}
				schedule();
			});
			schedule();
			return function () {
				alive = false;
				unsubscribe();
				if (observer) { observer.disconnect(); observer = null; }
				if (scanTimer !== null) { clearTimeout(scanTimer); scanTimer = null; }
				for (var i = 0; i < tracked.length; i++) { stop(tracked[i]); tracked[i].card = null; }
				tracked.length = 0;
			};
		}

		// ------------------------------------------------------------------
		// components
		// ------------------------------------------------------------------
		class XBoundary extends Component {
			constructor(p) { super(p); this.state = { err: null }; }
			static getDerivedStateFromError(e) { return { err: e }; }
			componentDidCatch(err) {
				// The boundary only surfaces the message inline; log the full
				// error so the next crash is pinpointable from the browser
				// console (2026-09-03).
				try {
					if (typeof console !== "undefined" && console.error) {
						console.error("[xlate] render error:", err && err.stack ? err.stack : err);
					}
				} catch (e) {}
			}
			render() {
				if (this.state.err) {
					var fb = this.props.fallback;
					if (fb !== null && fb !== undefined) {
						// Caller-supplied original-content fallback: a crashed
						// block must show its original text, never blank the
						// answer (2026-09-03: a 0.1.2-alpha renderer threw while
						// composing an answer and the whole answer was replaced
						// by the bare "[xlate] ..." line).
						return createElement("div", null,
							createElement("div", { className: "xl-warn" }, "[xlate] " + String(this.state.err && this.state.err.message ? this.state.err.message : this.state.err)),
							fb);
					}
					return createElement("div", { className: "xl-err" }, "[xlate] " + String(this.state.err && this.state.err.message ? this.state.err.message : this.state.err));
				}
				return this.props.children;
			}
		}

		function firstLine(t) { var i = t.indexOf("\n"); return i === -1 ? t : t.slice(0, i); }
		function latestLine(t) { var v = t.trimEnd(); var i = v.lastIndexOf("\n"); return i === -1 ? v : v.slice(i + 1); }

		function splitSentences(text) {
			var out = [];
			protectedTextParts(text).forEach(function (part) {
				if (part.code) { out.push(part); return; }
				var re = /[^。！？!?;\n]*[。！？!?;\n]+|[^。！？!?;\n]+/g, m;
				while ((m = re.exec(part.text)) !== null) {
					if (m[0].length === 0) { re.lastIndex++; continue; }
					out.push({ start: part.start + m.index, end: part.start + m.index + m[0].length, text: m[0], code: false, complete: true });
				}
			});
			return out;
		}
		var XL_STREAM_MARGIN = 120;
		var XL_STREAM_MIN_BATCH = 24;
		var XL_BATCH_CHARS = 900;
		function ThinkRow(props) {
			var text = props.text;
			var running = props.running;
			var s = useStore();
			var pairOpen = useState(false);
			var open = pairOpen[0], setOpen = pairOpen[1];
			var enabled = s.think && s.contextKnown && !s.officialEnabled;
			var lang = s.lang; var eager = props.eager !== false; var mode = s.mode || "lazy";
			var refPair = useState(function () { return { current: { segIdx: 0, transText: "", done: false, failed: false, busy: false } }; });
			var tRef = refPair[0];
			var tickPair = useState(0);
			var tick = tickPair[0], bump = tickPair[1];
			function mutate(fn) {
				tRef.current = fn(tRef.current);
				bump(function (n) { return n + 1; });
			}
			useEffect(function () {
				tRef.current = { segIdx: 0, transText: "", done: false, failed: false, busy: false, failCount: 0, retryAt: 0 };
				bump(function (n) { return n + 1; });
			}, [lang, enabled, s.cacheRevision]);
			// Latest text/running via ref so the self-driven loop below never
			// re-runs on streaming text changes. The old per-effect approach
			// depended on [text, running, tick]: every mutate bumped tick, the
			// cleanup set alive=false, and the re-run saw busy=true and bailed
			// — the in-flight result was dropped and transLen stayed 0 forever
			// (2026-08-24 root cause: chain works, thinking rows never fill).
			var stateRef = useState(function () { return { current: {} }; })[0];
			stateRef.current = { text: text, running: running };
			useEffect(function () {
				if (!enabled) return undefined; if (!(mode === "eager" || (mode === "lazy" && eager)) && !open) return undefined;
				var alive = true;
				(async function () {
					while (alive) {
						var cur = tRef.current;
						if (cur.done) return;
						if (cur.busy) { await sleepMs(150); continue; }
						if (cur.retryAt && Date.now() < cur.retryAt) { await sleepMs(300); continue; }
						var latest = stateRef.current.text;
						if (!latest || !latest.trim()) return;
						var isRunning = stateRef.current.running;
						var segs = splitSentences(latest);
						if (cur.segIdx >= segs.length) {
							mutate(function (p) { return Object.assign({}, p, { done: true }); });
							return;
						}
						// Streaming: only translate sentences before the live
						// tail margin. Settled: translate everything, in small
						// batches (local 7B models degrade on long blobs).
						var batch = "", count = 0, nextIdx = cur.segIdx;
						// The Host reads the first line of a batch as a line start, so a sentence
						// tail can pass for a list item there and the line under it for a nested
						// item. A tail never shares a batch with an indented line right under it.
						var opening = segs[cur.segIdx];
						var tail = opening.start > 0 && latest[opening.start - 1] !== "\n";
						var tailCut = false;
						for (var i = cur.segIdx; i < segs.length; i++) {
							if (isRunning && (!segs[i].complete || segs[i].end > latest.length - XL_STREAM_MARGIN)) break;
							if (tail && count && /^(?: {4}|\t)/.test(segs[i].text) && /^[^\n]*\n\s*$/.test(batch)) { tailCut = true; break; }
							batch += segs[i].text;
							nextIdx = i + 1;
							count++;
							if (batch.length >= XL_BATCH_CHARS) break;
						}
						if (count === 0 || (isRunning && !tailCut && batch.trim().length < XL_STREAM_MIN_BATCH)) {
							await sleepMs(200);
							continue;
						}
						// The Host parses each batch on its own, so a nested list line that opens a
						// batch has no parent there. This side already found it to be prose. The
						// very first line and a line with a space before its tab keep their indent:
						// the parser does not trust them as parents, and without it the Host would.
						// So does a line with a tab or more than 4 columns behind its marker: without
						// the indent its content moves to another column, which can free the line below.
						var lead = !opening.code && latest[opening.start - 1] === "\n" ? /^(?! {1,3}\t)[\t ]+(?=(?:[-+*]|[0-9]+[.)]) {1,4}[^\t ])/.exec(batch) : null;
						lead = lead ? lead[0] : "";
						// With nothing above the batch the Host can free a line this side keeps: it reads
						// a number under a paragraph as an item, and a parent without its indent has its
						// content further left. That line opens the next batch, where the Host keeps it.
						var hostParts = count > 1 ? protectedTextParts(batch.slice(lead.length)) : [];
						for (var j = cur.segIdx + 1; j < nextIdx; j++) {
							var at = segs[j].start - opening.start;
							var freed = segs[j].code && !hostParts.some(function (part) {
								return part.code && part.start <= at - lead.length && part.end >= at - lead.length + segs[j].text.length;
							});
							if (freed) { batch = batch.slice(0, at); nextIdx = j; break; }
						}
						mutate(function (p) { return Object.assign({}, p, { busy: true }); });
						var r = null;
						try { r = await requestTranslate(batch.slice(lead.length), lang); }
						catch (e) { r = null; }
						if (!alive) return;
						mutate(function (p) {
							var next = Object.assign({}, p, { busy: false });
							if (r && r.ok) {
								next.failed = false;
								next.retryAt = 0;
								next.transText = p.transText + lead + r.text;
								next.segIdx = Math.max(p.segIdx, nextIdx);
							} else {
								// A negative-cache hit is a cooldown, not another failed
								// network attempt. Resume automatically after it expires.
								next.failed = true;
								next.retryAt = Math.max(Date.now() + 2500, r && r.retryAt || Date.now() + 30000);
							}
							return next;
						});
					}
				})();
				return function () { alive = false; tRef.current = Object.assign({}, tRef.current, { busy: false }); };
			}, [lang, enabled, mode, eager, open, s.cacheRevision]);
			var t = tRef.current;
			var tt = UI_TEXT[s.lang] || UI_TEXT.en;
			var hasTr = !!(enabled && t.transText && !t.failed);
			var shown = hasTr ? t.transText : text;
			var summary = running ? latestLine(text) : firstLine(shown);
			return createElement("div", { className: "xl-think", "data-state": running ? "running" : "ok" },
				createElement("button", {
					className: "xl-think-row", type: "button",
					onClick: function () { setOpen(function (v) { return !v; }); }
				},
					createElement("span", { className: "xl-chev", "data-open": open || undefined }, "▶"),
					createElement("span", { className: "xl-think-title" }, running ? tt.thinking : tt.thinkTitle),
					createElement("span", { className: "xl-sep", "aria-hidden": true }),
					createElement("span", { className: "xl-think-summary" }, summary),
					t.failed ? createElement("span", { className: "xl-warn" }, tt.transFail) : null
				),
				open ? createElement("div", { className: "xl-think-body" },
					hasTr ? createElement("div", { className: "xl-trans" }, t.transText) : null,
					running || !hasTr
						? createElement("div", { className: "xl-orig-text" }, text)
						: createElement("details", { className: "xl-orig" },
							createElement("summary", null, tt.original),
							createElement("div", { className: "xl-orig-text" }, text)))
					: null);
		}

		function inlineNodes(s, kBase) {
			var out = [];
			var re = /(`[^`\n]+`)|(\*\*[^*]+\*\*)|(\*[^*\n]+\*)|(\[[^\]\n]+\]\([^)\s]+\))/g;
			var last = 0, m, k = 0;
			while ((m = re.exec(s)) !== null) {
				if (m.index > last) out.push(s.slice(last, m.index));
				var tok = m[0];
				k++;
				var key = kBase + "i" + k;
				if (tok.charAt(0) === "`") out.push(createElement("code", { key: key, className: "xl-code" }, tok.slice(1, -1)));
				else if (tok.indexOf("**") === 0) out.push(createElement("strong", { key: key }, tok.slice(2, -2)));
				else if (tok.charAt(0) === "*") out.push(createElement("em", { key: key }, tok.slice(1, -1)));
				else {
					var cut = tok.indexOf("](");
					out.push(createElement("a", { key: key, className: "xl-link", href: tok.slice(cut + 2, -1), target: "_blank", rel: "noreferrer" }, tok.slice(1, cut)));
				}
				last = m.index + tok.length;
			}
			if (last < s.length) out.push(s.slice(last));
			return out;
		}
		function tableCells(line) {
			var s = line.trim();
			if (s.charAt(0) === "|") s = s.slice(1);
			if (s.charAt(s.length - 1) === "|") s = s.slice(0, -1);
			return s.split("|").map(function (c) { return c.trim(); });
		}
		function isDelimRow(line) {
			var s = line.trim();
			if (s.charAt(0) === "|") s = s.slice(1);
			if (s.charAt(s.length - 1) === "|") s = s.slice(0, -1);
			var parts = s.split("|");
			if (!parts.length) return false;
			for (var p = 0; p < parts.length; p++) { if (!/^[\s:-]*$/.test(parts[p])) return false; }
			return /-/.test(s);
		}
		function Markdownish(props) {
			var lines = props.text.split("\n");
			var blocks = [];
			var i = 0, pk = 0;
			function nk() { pk++; return "b" + pk; }
			while (i < lines.length) {
				var line = lines[i];
				if (line.trim() === "") { i++; continue; }
				if (/^\s*```/.test(line)) {
					var buf = [];
					i++;
					while (i < lines.length && !/^\s*```/.test(lines[i])) { buf.push(lines[i]); i++; }
					i++;
					blocks.push(createElement("pre", { key: nk(), className: "xl-pre" }, createElement("code", null, buf.join("\n"))));
					continue;
				}
				var h = line.match(/^(#{1,4})\s+(.*)$/);
				if (h) {
					blocks.push(createElement("div", { key: nk(), className: "xl-h" }, inlineNodes(h[2], nk())));
					i++;
					continue;
				}
				if (/^\s*(?:[-*_]\s*){3,}$/.test(line)) { blocks.push(createElement("hr", { key: nk() })); i++; continue; }
				if (/^\s*>\s?/.test(line)) {
					var bq = [];
					while (i < lines.length && /^\s*>\s?/.test(lines[i])) { bq.push(lines[i].replace(/^\s*>\s?/, "")); i++; }
					blocks.push(createElement("blockquote", { key: nk(), className: "xl-bq" }, inlineNodes(bq.join(" "), nk())));
					continue;
				}
				if (/^\s*[-*+]\s+/.test(line)) {
					var ulItems = [];
					while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) { ulItems.push(lines[i].replace(/^\s*[-*+]\s+/, "")); i++; }
					blocks.push(createElement("ul", { key: nk(), className: "xl-ul" }, ulItems.map(function (it, n) {
						return createElement("li", { key: n }, inlineNodes(it, nk() + "l" + n));
					})));
					continue;
				}
				if (/^\s*\d+[.)]\s+/.test(line)) {
					var olItems = [];
					while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { olItems.push(lines[i].replace(/^\s*\d+[.)]\s+/, "")); i++; }
					blocks.push(createElement("ol", { key: nk(), className: "xl-ol" }, olItems.map(function (it, n) {
						return createElement("li", { key: n }, inlineNodes(it, nk() + "l" + n));
					})));
					continue;
				}
				if (/^\s*\|/.test(line) && i + 1 < lines.length && isDelimRow(lines[i + 1])) {
					var headCells = tableCells(line);
					i += 2;
					var bodyRows = [];
					while (i < lines.length && /^\s*\|/.test(lines[i])) { bodyRows.push(tableCells(lines[i])); i++; }
					var thead = createElement("thead", null, createElement("tr", null, headCells.map(function (c, n) {
						return createElement("th", { key: n }, inlineNodes(c, nk() + "h" + n));
					})));
					var tbody = bodyRows.map(function (r, n) {
						return createElement("tr", { key: n }, r.map(function (c, j) {
							return createElement("td", { key: j }, inlineNodes(c, nk() + "d" + n + "j" + j));
						}));
					});
					blocks.push(createElement("div", { key: nk(), className: "xl-table-wrap" },
						createElement("table", { className: "xl-table" }, thead, createElement("tbody", null, tbody))));
					continue;
				}
				var para = [line];
				i++;
				while (i < lines.length && lines[i].trim() !== "" && !/^\s*(?:```|#{1,4}\s|>|[-*+]\s|\d+[.)]\s)/.test(lines[i])) { para.push(lines[i]); i++; }
				blocks.push(createElement("p", { key: nk(), className: "xl-p" }, inlineNodes(para.join("\n"), nk())));
			}
			return createElement("div", { className: "xl-md" }, blocks);
		}
		function TextBlock(props) {
			var s = useStore();
			var tt = UI_TEXT[s.lang] || UI_TEXT.en;
			var tr = useXlate(props.text, s.ans && !props.streaming);
			var hasTr = !!(tr && tr.ok && !tr.skipped && tr.text !== props.text);
			// Official MarkdownText when available: keeps the full official
			// formatting (code copy, highlighting, tables...). Translated text
			// replaces the body when answer translation is on; original stays in
			// a collapsible details block.
			var mdLabels = MarkdownText ? markdownLabels(tt) : undefined;
			// Flat `codeLabels` is what ≤ 0.1.1-rc renderers read; the 0.1.2+ ones ignore
			// it and read the nested `labels` instead.
			var codeLabels = mdLabels ? mdLabels.code : undefined;
			var MDT = MarkdownText || Markdownish;
			var body = hasTr ? tr.text : props.text;
			return createElement("div", null,
				createElement(MDT, MarkdownText
					? { text: body, streaming: props.streaming, labels: mdLabels, codeLabels: codeLabels,
						fileMentions: props.fileMentions, textInteractionSource: !hasTr && props.textInteractionSource }
					: { text: body, streaming: props.streaming }),
				hasTr ? createElement("details", { className: "xl-orig" },
					createElement("summary", null, tt.original),
					createElement("div", null, createElement(MDT, MarkdownText
						? { text: props.text, labels: mdLabels, codeLabels: codeLabels,
							fileMentions: props.fileMentions, textInteractionSource: props.textInteractionSource }
						: { text: props.text }))) : null);
		}

		function ProcessReasoning(props) {
			var ref = props.useGroupAction ? props.useGroupAction(props.hidden, props.reveal) : undefined;
			return createElement("div", { ref: ref, hidden: props.useGroupAction ? undefined : props.hidden,
				"data-turn-process-inline": props.hidden || undefined }, props.children);
		}
		function noContextMenu() { return null; }
		function AssistantView(props) {
			var node = props.node;
			var data = node.data;
			var groupPart = props.groupPart;
			var useTurnData = props.useTurnData;
			var tt = UI_TEXT[useStore().lang] || UI_TEXT.en;
			var tail = useTurnData("turn-tail");
			var loc = node.location || {};
			var turn = (loc.kind === "turn" || loc.kind === "step") ? loc.turn : undefined;
			var owner = undefined;
			if (turn && turn.status === "closed" && data.finalNode !== undefined && tail && tail.closing && tail.closing.finalNode && tail.closing.finalNode.seq === data.finalNode.seq) {
				owner = { turn: turn, seq: data.finalNode.seq, openFile: props.openFile };
			}
			// The menu hook belongs to the chat slot. Keep its call order stable
			// as a streaming step settles and becomes the closing answer.
			var useContextMenu = props.useContextMenu || noContextMenu;
			var menu = useContextMenu();
			var trigger = menu && typeof menu.getTriggerProps === "function" && props.sessionId != null
				? function (path) {
					// The deliverables resolver supplies the original path, even
					// when the inline text is only a basename or a tool alias.
					return menu.getTriggerProps(function () {
						return { kind: "file", value: { sessionId: props.sessionId, path: path } };
					});
				} : undefined;
			var mentions = owner !== undefined && props.fileMentions ? props.fileMentions(owner, trigger) : undefined;
			var streaming = data.status === "running";
			var interrupted = data.status === "interrupted"; var isLatest = !streaming && data.finalNode !== undefined && tail && tail.closing && tail.closing.finalNode && tail.closing.finalNode.seq === data.finalNode.seq; var eager = streaming || isLatest;
			var blocks = data.blocks || [];
			var process = props.turnProcess;
			var reasoningHidden = !!(process && process.foldable && !process.open && groupPart !== "reasoning");
			var revealProcess = function () { if (process) process.setOpen(true); };
			var hasVisible = streaming || interrupted === true || blocks.some(function (b) { return b.kind !== "tool-call"; });
			if (!hasVisible) return null;
			var rendered = [];
			var last = blocks.length - 1;
			for (var i = 0; i < blocks.length; i++) {
				var block = blocks[i];
				if (!block) continue;
				// DSH may mount this step separately for reasoning and response.
				// Keep original block indexes so streaming-tail detection is unchanged.
				if (groupPart === "reasoning" && block.kind !== "reasoning") continue;
				if (groupPart === "response" && block.kind === "reasoning") continue;
				if (block.kind === "text") {
					rendered.push(createElement(TextBlockSafe, { key: "t" + i, text: block.text, streaming: streaming,
						fileMentions: mentions, textInteractionSource: data.status === "settled" && !!(data.finalNode && data.finalNode.messageId) }));
				} else if (block.kind === "reasoning") {
					// DSH can emit an empty block-start before the first reasoning delta.
					if (typeof block.text !== "string" || !block.text.trim()) continue;
					rendered.push(createElement(ProcessReasoning, { key: "r" + i, hidden: reasoningHidden,
						useGroupAction: props.useGroupAction, reveal: revealProcess },
						createElement(ThinkRow, { text: block.text, running: streaming && i === last, eager: eager })));
				} else if (block.kind === "image") {
					var start = i;
					var group = [block];
					while (i + 1 < blocks.length && blocks[i + 1] && blocks[i + 1].kind === "image") { group.push(blocks[i + 1]); i++; }
					var gallery = { images: group.map(function (b) { return { attachment: b.attachment }; }), loadImage: props.loadImage, align: "start" };
					rendered.push(createElement(Fragment, { key: "g" + start }, props.renderFactorySlot
						? props.renderFactorySlot("conversation.images.content", gallery) : props.renderMessageImages(gallery)));
				} else if (block.kind === "tool-call") {
					// grouped into tool rows by the chat view
				} else {
					rendered.push(createElement("pre", { key: "u" + i, className: "xl-pre" }, JSON.stringify(block, null, 2)));
				}
			}
			var showStopped = interrupted && (groupPart === undefined || groupPart === "response" ||
				!blocks.some(function (b) { return b && b.kind !== "reasoning" && b.kind !== "tool-call"; }));
			return createElement("div", null, rendered,
				showStopped ? createElement("span", { className: "xl-warn" }, (props.t && props.t("message.stopped")) || tt.stopped) : null);
		}

		function originalBlocksText(blocks, groupPart) {
			var parts = [];
			for (var i = 0; i < blocks.length; i++) {
				var b = blocks[i];
				if (!b) continue;
				if (groupPart === "reasoning" && b.kind !== "reasoning") continue;
				if (groupPart === "response" && b.kind === "reasoning") continue;
				if ((b.kind === "text" || b.kind === "reasoning") && typeof b.text === "string" && b.text.trim()) parts.push(b.text);
			}
			return parts;
		}
		// Per-text-block fuse: the official MarkdownText path stays the normal
		// renderer for streaming and settled text alike. If it throws for a
		// specific block, only that block degrades to its ORIGINAL text through
		// the crash-proof Markdownish renderer (plus a one-line warning) instead
		// of the whole answer being replaced by the [xlate] error line.
		function TextBlockSafe(props) {
			return createElement(XBoundary,
				{ fallback: createElement(Markdownish, { text: props.text }) },
				createElement(TextBlock, props));
		}
		// Whole-assistant fuse: if scaffolding above the block loop throws
		// (hooks, turn-data, image loader...), fall back to the original prose
		// of every text/reasoning block so the answer never vanishes.
		function AssistantViewSafe(props) {
			var fb = null;
			try {
				var node = props && props.node;
				var blocks = node && node.data && Array.isArray(node.data.blocks) ? node.data.blocks : [];
				var parts = originalBlocksText(blocks, props.groupPart);
				if (parts.length) fb = createElement("div", null, createElement(Markdownish, { text: parts.join("\n\n") }));
			} catch (e) { fb = null; }
			return createElement(XBoundary, { fallback: fb }, createElement(AssistantView, props));
		}

		function planSummaryOf(todos) {
			var done = 0, active = null, extra = 0;
			for (var i = 0; i < todos.length; i++) {
				var td = todos[i];
				if (td.status === "completed") done++;
				else if (td.status === "in_progress") {
					if (active === null && typeof td.content === "string") active = td.content;
					else extra++;
				}
			}
			return { done: done, total: todos.length, active: active, extra: extra };
		}
		var TODO_SETTLE_MS = 500;
		function TodoItemLine(props) {
			var s = useStore();
			var content = typeof props.item.content === "string" ? props.item.content : "";
			var tr = useXlate(content, s.todo && !props.preparing, TODO_SETTLE_MS);
			var hasTr = !!(tr && tr.ok && !tr.skipped && tr.text !== content);
			var glyph = props.item.status === "completed" ? "✓" : props.item.status === "in_progress" ? "◐" : "○";
			return createElement("div", { className: "xl-item" },
				createElement("span", { className: "xl-glyph" }, glyph),
				createElement("span", {
					className: "xl-item-text",
					title: hasTr ? content : undefined
				}, hasTr ? tr.text : content));
		}
		function XTodoRow(props) {
			var s = useStore();
			var tt = UI_TEXT[s.lang] || UI_TEXT.en;
			var pair = useState(false);
			var open = pair[0], setOpen = pair[1];
			var block = props.block;
			var preparing = props.phase === "preparing" || block.phase === "preparing";
			var argsRaw = (("kind" in block) && block.call && typeof block.call.argsRaw === "string" ? block.call.argsRaw : (typeof block.argsRaw === "string" ? block.argsRaw : "")) || "";
			var todos = null;
			try {
				var parsed = JSON.parse(argsRaw);
				var allOk = Array.isArray(parsed && parsed.todos);
				if (allOk) {
					todos = parsed.todos;
					for (var i = 0; i < todos.length; i++) {
						if (!todos[i] || typeof todos[i] !== "object") { todos = null; break; }
					}
				}
			} catch (e) { todos = null; }
			var summary = todos !== null ? planSummaryOf(todos) : null;
			var tr = useXlate(summary && summary.active !== null ? summary.active : null, s.todo && !preparing, TODO_SETTLE_MS);
			var hasTr = !!(tr && tr.ok && !tr.skipped && summary && summary.active !== null && tr.text !== summary.active);
			var head = summary
				? tt.doneFmt.replace("{d}", String(summary.done)).replace("{t}", String(summary.total))
				: tt.taskList;
			var summaryText = summary && summary.active !== null
				? head + " · " + (hasTr ? tr.text : summary.active)
				: head;
			return createElement("div", { className: "xl-todo" },
				createElement("button", {
					className: "xl-row", type: "button",
					onClick: function () { setOpen(function (v) { return !v; }); }
				},
					createElement("span", { className: "xl-dot" + (summary && summary.done === summary.total ? " xl-dot-ok" : "") }),
					createElement("span", { className: "xl-title" }, tt.tasks),
					createElement("span", { className: "xl-sep", "aria-hidden": true }),
					createElement("span", { className: "xl-summary" }, summaryText),
					summary && summary.extra > 0 ? createElement("span", { className: "xl-suffix" }, "+" + summary.extra) : null,
					typeof props.inspect === "function"
						? createElement("button", {
							className: "xl-inspect", type: "button",
							onClick: function (e) { e.stopPropagation(); props.inspect(); }
						}, "⤢")
						: null
				),
				open && todos !== null
					? createElement("div", { className: "xl-items" }, todos.map(function (it, n) {
						return createElement(TodoItemLine, { key: n, item: it, preparing: preparing });
					}))
					: null);
		}

		// The plan strip above the composer (official ui-conversation TodoDock,
		// 'conversation.input.dock' id 'todo'). Shadowing that id at a lower
		// priority replaces the shipped panel with a translated one: title and
		// per-status counts stay in the app locale (via the t seat), item
		// contents go through the same useXlate path as the in-flow todo row.
		function XDockTodoItem(props) {
			var s = useStore();
			var gid = useId();
			var content = typeof props.item.content === "string" ? props.item.content : "";
			// The dock receives a todos projection without a Tool call phase.
			var tr = useXlate(content, s.todo, TODO_SETTLE_MS);
			var hasTr = !!(tr && tr.ok && !tr.skipped && tr.text !== content);
			var status = props.item.status;
			var glyph = null;
			if (status === "completed") {
				glyph = createElement("svg", { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", "aria-hidden": true, className: "xl-dock-glyph-ok" },
					createElement("circle", { cx: 7, cy: 7, r: 6.4, stroke: "currentColor", strokeWidth: 1.2 }),
					createElement("path", { d: "M10.9631 5.71411L7.70154 8.97571C7.48011 9.19714 7.27736 9.40099 7.09229 9.54993C6.89742 9.70669 6.66314 9.85279 6.3634 9.90027C6.2049 9.92534 6.04339 9.92534 5.88489 9.90027C5.58515 9.85279 5.35087 9.70669 5.15601 9.54993C4.97093 9.40099 4.76818 9.19714 4.54675 8.97571L3.03516 7.46411L3.96313 6.53613L5.47473 8.04773C5.7169 8.28989 5.86196 8.43389 5.97888 8.52795C6.08597 8.61409 6.10875 8.60701 6.08997 8.604C6.11259 8.60758 6.13571 8.60758 6.15833 8.604C6.13954 8.60701 6.16232 8.61409 6.26941 8.52795C6.38633 8.43389 6.53139 8.28989 6.77356 8.04773L10.0352 4.78613L10.9631 5.71411Z", fill: "currentColor" }));
			} else if (status === "in_progress") {
				glyph = createElement("svg", { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", "aria-hidden": true, className: "xl-dock-glyph-run" },
					createElement("defs", null,
						createElement("linearGradient", { id: gid, x1: 2.5, y1: 12, x2: 10.5, y2: 3.5, gradientUnits: "userSpaceOnUse" },
							createElement("stop", { stopColor: "currentColor" }),
							createElement("stop", { offset: 1, stopColor: "currentColor", stopOpacity: 0 }))),
					createElement("circle", { cx: 7, cy: 7, r: 6.4, stroke: "url(#" + gid + ")", strokeWidth: 1.2 }));
			} else {
				glyph = createElement("svg", { width: 14, height: 14, viewBox: "0 0 14 14", fill: "none", "aria-hidden": true, className: "xl-dock-glyph-wait" },
					createElement("circle", { cx: 7, cy: 7, r: 6.4, stroke: "currentColor", strokeWidth: 1.2, strokeDasharray: "2.4 2.4" }));
			}
			return createElement("li", { className: "xl-dock-item", "data-status": status },
				createElement("span", { className: "xl-dock-glyph", "aria-hidden": true }, glyph),
				createElement("span", {
					className: "xl-dock-content",
					title: hasTr ? content : undefined
				}, hasTr ? tr.text : content));
		}
		function XDockTodo(props) {
			var s = useStore();
			var t = props.t;
			var todos = props.useProjection("todos");
			var list = Array.isArray(todos) ? todos : [];
			var pairOpen = useState(false);
			var open = pairOpen[0], setOpen = pairOpen[1];
			if (list.length === 0) return null;
			var done = 0, active = 0;
			for (var i = 0; i < list.length; i++) {
				var st = list[i] && list[i].status;
				if (st === "completed") done++;
				else if (st === "in_progress") active++;
			}
			var pending = list.length - done - active;
			var segs = [];
			function seg(key, params, count) {
				if (count <= 0) return;
				var label = null;
				try { label = t ? t(key, params) : null; } catch (e) { label = null; }
				if (typeof label === "string" && label) segs.push(label);
			}
			seg("todo.progress.done", { done: done }, done);
			seg("todo.progress.active", { active: active }, active);
			seg("todo.progress.pending", { pending: pending }, pending);
			var title = null;
			try { title = t ? t("todo.title") : null; } catch (e) { title = null; }
			if (typeof title !== "string" || !title) title = "Tasks";
			var progress = segs.join("\u2002·\u2002");
			return createElement("section", { className: "xl-dock", "data-testid": "todo-panel", "aria-label": title },
				createElement("div", { className: "xl-dock-body" },
					createElement("button", {
						type: "button", className: "xl-dock-header", "aria-expanded": open,
						onClick: function () { setOpen(function (v) { return !v; }); }
					},
						IconChecklist ? createElement("span", { className: "xl-dock-lead", "aria-hidden": true }, createElement(IconChecklist, null)) : null,
						createElement("span", { className: "xl-dock-title" }, title),
						createElement("span", { className: "xl-dock-progress" }, progress),
						createElement("span", { className: "xl-dock-chev", "aria-hidden": true },
							open
								? (IconChevronDown ? createElement(IconChevronDown, null) : null)
								: (IconChevronUp ? createElement(IconChevronUp, null) : null))),
					open ? createElement("ul", { className: "xl-dock-list" }, list.map(function (it, i) {
						// Two todos can carry the same text (or none at all): the index keeps
						// the keys unique, which is what React needs from a key.
						return createElement(XDockTodoItem, { key: (it.content || "item") + "#" + i, item: it });
					})) : null));
		}

		function clearCache() {
			mem.clear();
			try {
				var keys = [];
				for (var i = 0; i < localStorage.length; i++) {
					var k = localStorage.key(i);
					if (k && k.indexOf(MEM_KEY) === 0) keys.push(k);
				}
				for (var j = 0; j < keys.length; j++) localStorage.removeItem(keys[j]);
			} catch (e) {}
		}

		function StatusBlock(props) {
			var s = useStore();
			var t = UI_TEXT[s.lang] || UI_TEXT.en;
			// `mem` is a plain Map, so clearing it changes nothing React can see: the
			// 缓存条目 counter kept the old number until some other state moved.
			var tickPair = useState(0);
			var bumpTick = tickPair[1];
			useEffect(function () { var notify = function () { bumpTick(function (n) { return n + 1; }); }; statusListeners.add(notify); return function () { statusListeners.delete(notify); }; }, []);
			// A lower-ranked provider test cannot displace a verified higher-ranked one.
			var currentCfg = draft.cfg || {};
			var ids = (currentCfg.chain || []).concat(currentCfg.fallback && currentCfg.fallback.enabled ? currentCfg.fallback.chain || [] : []);
			var inUse = LOCAL_EMPTY[s.lang] || LOCAL_EMPTY.en;
			for (var i = 0; i < ids.length; i++) {
				var id = ids[i], p = currentCfg.providers && currentCfg.providers[id], check = providerChecks[id];
				if (p && (p.enabled || p.source === "dsh") && check && check.ok && check.signature === providerFingerprint(p)) {
					inUse = (t.labels[id] || providerName(id, p)) + (check.model ? " · " + check.model : "");
					break;
				}
			}
			if (props && props.page) return createElement("div", { className: "xl-status-overview" },
				createElement("div", null,
					createElement("div", { className: "xl-current-label" }, t.currentInUse),
					createElement("div", { className: "xl-current-value" }, inUse)),
				createElement("div", { className: "xl-metrics" },
					createElement("div", { className: "xl-metric" },
						createElement("div", { className: "xl-metric-value" }, stats.ok + " / " + stats.fail),
						createElement("div", { className: "xl-metric-label" }, t.status)),
					createElement("div", { className: "xl-metric" },
						createElement("div", { className: "xl-metric-value" }, String(mem.size)),
						createElement("div", { className: "xl-metric-label" }, t.cacheEntries))),
				createElement("button", { className: "xl-btn", type: "button", onClick: function () { clearCache(); bumpTick(function (n) { return n + 1; }); } }, t.clearCache),
				stats.lastError ? createElement("div", { className: "xl-err" }, t.lastError + ": " + stats.lastError) : null);
			return createElement("div", null,
				// The clear button rides the "当前使用" row, pushed to that row's end:
				// one row per idea (what is in use, then the counters), no stray rows.
				createElement("div", { className: "xl-kv" },
					createElement("b", null, t.currentInUse),
					createElement("span", { className: "xl-kv-value" }, inUse),
					createElement("button", {
						className: "xl-btn", type: "button",
						style: { marginLeft: "auto", flex: "0 0 auto" },
						onClick: function () { clearCache(); bumpTick(function (n) { return n + 1; }); }
					}, t.clearCache)),
				createElement("div", { className: "xl-kv" },
					createElement("b", null, t.status),
					createElement("span", null, stats.ok + " / " + stats.fail),
					createElement("span", { className: "xl-kv-sep" }, "·"),
					createElement("b", null, t.cacheEntries),
					createElement("span", null, String(mem.size))),
				stats.lastError ? createElement("div", { className: "xl-err" }, t.lastError + ": " + stats.lastError) : null);
		}

		// Shared label for a provider entry: the built-in openai is the local
		// Ollama ("本地部署模型（Ollama）"); any OTHER openai-type provider
		// (custom gateway or DSH-discovered) is "OpenAI-compatible" — labels are
		// keyed by provider id (google/bing/openai), so t.labels[type] would
		// mislabel every openai-type DSH/custom provider as the local model.
		function providerLabel(id, p, t) {
			if (id === "openai" && (!p || p.source !== "dsh")) return t.labels.openai;
			if (p && p.type === "openai") return t.providerOpenAICompat;
			return p && t.labels[p.type] ? t.labels[p.type] : p ? p.type : id;
		}

		function providerName(id, p) {
			return (p.source === "dsh" && p.displayName) || id;
		}

		function createProviderName(id, p, isBuiltin) {
			// The name cell also keeps the controls aligned on built-in rows.
			var name = isBuiltin ? "" : providerName(id, p);
			var isDsh = !isBuiltin && p.source === "dsh";
			if (isDsh && p.model) name += " · " + p.model;
			return createElement("span", { className: "xl-provider-name" + (isDsh ? " xl-provider-name-dsh" : ""), title: name || undefined }, name);
		}

		function createProviderRow(id, chain, provs, cfg, t, actions, testState) {
			var p = provs[id] || {};
			if (testState && testState.signature !== providerFingerprint(p)) testState = undefined;
			// Built-ins: google/bing (free endpoints) and openai (the local
			// Ollama provider). They live in DEFAULT_CONFIG, survive full
			// replaces on the host, and can only be toggled or removed from
			// the chain — never deleted.
			var isBuiltin = id === "google" || id === "bing" || id === "openai";
			var isDsh = p.source === "dsh";
			// Built-in openai → local Ollama label (t.labels.openai);
			// custom/DSH openai-type → generic "OpenAI-compatible" (m10);
			// everything else → t.labels[p.type] or the raw type string.
			var label = providerLabel(id, p, t);
			// Checkbox semantics: this list IS the delivery order. A DSH provider
			// is activated by chain membership (see runChainFor), so its checkbox
			// adds/removes it from the chain; every other provider keeps an
			// `enabled` flag the checkbox toggles (disabled ones are skipped).
			var inChain = chain.indexOf(id) >= 0;
			var onTitle = isDsh
				? (inChain ? t.providerRemoveFromChain : t.providerAddToChain)
				: (p.enabled !== false ? t.providerOn : t.providerOff);
			var isChecked = isDsh ? inChain : (p.enabled !== false);
			return createElement("div", {
				key: id, className: "xl-provider-row", draggable: "true",
				"data-id": id,
				onDragStart: function (e) { e.dataTransfer.setData("text/plain", id); e.dataTransfer.effectAllowed = "move"; },
				onDragOver: function (e) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; },
				onDrop: function (e) { e.preventDefault(); var from = e.dataTransfer.getData("text/plain"); if (from) actions.reorder(from, id); }
			},
				createElement("span", { className: "xl-provider-type" }, label),
				createProviderName(id, p, isBuiltin),
				// The local endpoint carries its model right here: the chip opens the
				// picker inline instead of a separate "模型" block further down.
				id === "openai" ? createElement("button", {
					className: "xl-chip", type: "button", title: t.chooseModel,
					onClick: function () { actions.toggleModelMenu(id); }
				}, (p.model || t.chooseModel) + " ▾") : null,
				isDsh ? createElement("span", { className: "xl-badge", title: p.apiKeyEnv ? "env:" + p.apiKeyEnv : undefined }, t.providerDsh) : null,
				!isDsh && p.apiKeyEnv ? createElement("span", { className: "xl-badge" }, "env:" + p.apiKeyEnv) : null,
				createElement("input", {
					type: "checkbox", checked: isChecked, title: onTitle,
					onChange: function (e) {
						if (isDsh) { if (e.target.checked) actions.addToChain(id); else actions.removeFromChain(id); }
						else actions.toggle(id, e.target.checked);
					}
				}),
				createElement("button", { className: "xl-btn", type: "button", title: t.providerUp, onClick: function () { actions.move(id, -1); } }, "↑"),
				createElement("button", { className: "xl-btn", type: "button", title: t.providerDown, onClick: function () { actions.move(id, 1); } }, "↓"),
				createElement("button", { className: "xl-btn", type: "button", disabled: !!(testState && testState.phase === "testing"), onClick: function () { actions.test(id); } }, testState && testState.phase === "testing" ? t.testing : t.providerTest),
				testState ? createElement("span", {
					className: "xl-note" + (testState.phase === "fail" ? " xl-err" : ""),
					role: "status",
					title: testState.text || undefined,
					style: { marginLeft: "4px", maxWidth: "280px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "inline-block", verticalAlign: "middle" }
				}, testState.text || "") : null,
				// The built-ins (google / bing / the local Ollama entry) are
				// permanent: the checkbox is their on/off switch, so there is
				// nothing to remove from the list and nothing to delete. A custom
				// provider is deleted whole with the ×. A DSH row is managed by the
				// harness: unchecking it removes it from the chain only.
				!isBuiltin && !isDsh ? createElement("button", { className: "xl-btn", type: "button", onClick: function () { actions.edit(id); } }, t.providerEdit) : null,
				!isBuiltin && !isDsh ? createElement("button", { className: "xl-x-btn", type: "button", title: t.providerDelete, onClick: function () { actions.del(id); } }, "×") : null);
		}

		// ------------------------------------------------------------------
		// Draft state that must survive a remount.
		//
		// The shell keys list-slot rows by REGISTRATION IDENTITY (a fresh entry object
		// gets a fresh React key — ui-renderer scoped-slots entryKeyOf), and this panel
		// re-registers its settings section whenever the UI language changes so the nav
		// title follows along. A remount is the price of that: every useState inside the
		// panel is thrown away, which used to mean a half-typed provider form vanished
		// and the panel flashed "host half not loaded" while it refetched the config.
		//
		// So the state a user can be in the middle of — the open form and its fields,
		// the message, the menus, the download progress, and the last known config —
		// lives here instead, outside React. Refs (cfgRef/seqRef) deliberately do NOT:
		// they belong to the instance that owns the in-flight requests.
		// ------------------------------------------------------------------
		var draft = {};
		var LOCAL_EMPTY = { "zh-CN": "尚未验证可用提供方", en: "No provider verified yet", ja: "提供元は未確認です", ko: "검증된 제공자가 없습니다", es: "Sin proveedor verificado", fr: "Aucun fournisseur vérifié", de: "Noch kein Anbieter geprüft", ru: "Провайдер пока не проверен", pt: "Nenhum provedor verificado" };
		var LOCAL_PHASES = ["checking", "needs_install", "downloading_ollama", "verifying", "installing", "starting", "needs_model", "downloading_model", "loading_model", "ready", "error", "setup", "retry", "manual"];
		var LOCAL_LABELS = {
			pt: ["Verificando o Ollama existente", "Ollama não encontrado", "Baixando o Ollama", "Verificando o instalador", "Instalando o Ollama", "Iniciando o Ollama", "Modelo selecionado ainda não baixado", "Baixando o modelo", "Carregando o modelo", "Modelo local pronto", "Falha na preparação", "Instalar e preparar (inclui o modelo)", "Tentar preparar novamente", "Guia oficial de instalação"],
			"zh-CN": ["检查已有 Ollama", "未找到 Ollama", "下载 Ollama", "验证安装包", "安装 Ollama", "启动 Ollama", "所选模型尚未下载", "下载模型", "加载模型", "本地模型已就绪", "准备失败", "一键安装并准备（含模型下载）", "重试准备", "打开官方安装指南"],
			en: ["Checking existing Ollama", "Ollama not found", "Downloading Ollama", "Verifying installer", "Installing Ollama", "Starting Ollama", "Selected model is not downloaded", "Downloading model", "Loading model", "Local model is ready", "Preparation failed", "Install and prepare (includes model download)", "Retry preparation", "Official installation guide"],
			ja: ["既存の Ollama を確認", "Ollama が見つかりません", "Ollama をダウンロード", "インストーラーを検証", "Ollama をインストール", "Ollama を起動", "モデルは未ダウンロード", "モデルをダウンロード", "モデルをロード", "ローカルモデル準備完了", "準備に失敗", "インストールして準備（モデルを含む）", "準備を再試行", "公式インストールガイド"],
			ko: ["기존 Ollama 확인", "Ollama를 찾을 수 없음", "Ollama 다운로드", "설치 파일 검증", "Ollama 설치", "Ollama 시작", "모델이 다운로드되지 않음", "모델 다운로드", "모델 로드", "로컬 모델 준비 완료", "준비 실패", "설치 및 준비 (모델 다운로드 포함)", "준비 다시 시도", "공식 설치 안내"],
			es: ["Comprobando Ollama", "Ollama no encontrado", "Descargando Ollama", "Verificando instalador", "Instalando Ollama", "Iniciando Ollama", "Modelo sin descargar", "Descargando modelo", "Cargando modelo", "Modelo local listo", "Preparación fallida", "Instalar y preparar (incluye el modelo)", "Reintentar preparación", "Guía oficial de instalación"],
			fr: ["Vérification de Ollama", "Ollama introuvable", "Téléchargement de Ollama", "Vérification du programme", "Installation de Ollama", "Démarrage de Ollama", "Modèle non téléchargé", "Téléchargement du modèle", "Chargement du modèle", "Modèle local prêt", "Échec de préparation", "Installer et préparer (modèle inclus)", "Réessayer", "Guide officiel"],
			de: ["Ollama prüfen", "Ollama nicht gefunden", "Ollama herunterladen", "Installationsdatei prüfen", "Ollama installieren", "Ollama starten", "Modell nicht heruntergeladen", "Modell herunterladen", "Modell laden", "Lokales Modell bereit", "Vorbereitung fehlgeschlagen", "Installieren und vorbereiten (mit Modell)", "Erneut vorbereiten", "Offizielle Installationsanleitung"],
			ru: ["Проверка Ollama", "Ollama не найден", "Загрузка Ollama", "Проверка установщика", "Установка Ollama", "Запуск Ollama", "Модель не скачана", "Скачивание модели", "Загрузка модели", "Локальная модель готова", "Ошибка подготовки", "Установить и подготовить (с моделью)", "Повторить подготовку", "Официальная инструкция"],
		};
		var MEMORY_KEYS = ["release", "idle", "never", "hint", "loaded", "unloaded", "unavailable", "waiting_idle", "unloading_model"];
		var MEMORY_LABELS = {
			pt: ["Liberar memória do modelo", "Liberar após inatividade", "Desativar liberação automática", "Ao salvar, aplica-se ao modelo carregado. Cada tradução reinicia o prazo; outros aplicativos também podem prolongá-lo. Só o modelo selecionado é liberado e recarrega na próxima tradução.", "Modelo carregado", "Modelo liberado", "O Ollama não está em execução ou está inacessível", "Aguardando as traduções atuais", "Liberando memória do modelo"],
			"zh-CN": ["释放模型内存", "空闲后自动释放", "关闭自动释放", "保存后应用于已加载模型；每次翻译后重新计时。其他应用使用同一模型也会延长驻留。仅释放所选模型，下次翻译时自动加载。", "模型已加载", "模型已释放", "Ollama 未运行或不可达", "等待当前翻译结束", "正在释放模型内存"],
			en: ["Release model memory", "Release after idle", "Disable auto release", "Applies to a loaded model when saved. Each translation restarts the idle timer; other apps using the model can extend it. Only the selected model is released and reloads for the next translation.", "Model loaded", "Model unloaded", "Ollama is not running or unreachable", "Waiting for current translations", "Releasing model memory"],
			ja: ["モデルメモリを解放", "アイドル後に自動解放", "自動解放を無効化", "保存時にロード済みモデルへ適用します。翻訳のたびに待機時間をリセットし、他のアプリの使用でも延長されます。選択したモデルだけを解放し、次の翻訳時に再ロードします。", "モデルロード済み", "モデル解放済み", "Ollama が停止中または接続できません", "現在の翻訳の完了を待機", "モデルメモリを解放中"],
			ko: ["모델 메모리 해제", "유휴 후 자동 해제", "자동 해제 끄기", "저장하면 로드된 모델에 적용됩니다. 번역할 때마다 유휴 시간이 다시 시작되며 다른 앱의 사용으로도 연장됩니다. 선택한 모델만 해제하고 다음 번역 시 다시 로드합니다.", "모델 로드됨", "모델 해제됨", "Ollama가 실행 중이 아니거나 연결할 수 없습니다", "현재 번역이 끝나기를 기다리는 중", "모델 메모리 해제 중"],
			es: ["Liberar memoria del modelo", "Liberar tras inactividad", "Desactivar liberación automática", "Al guardar se aplica al modelo cargado. Cada traducción reinicia el plazo; otras aplicaciones también pueden prolongarlo. Solo se libera el modelo seleccionado y se recarga al traducir.", "Modelo cargado", "Modelo descargado de memoria", "Ollama no está ejecutándose o no es accesible", "Esperando las traducciones actuales", "Liberando memoria del modelo"],
			fr: ["Libérer la mémoire du modèle", "Libérer après inactivité", "Désactiver la libération automatique", "Le délai est appliqué au modèle chargé dès l’enregistrement. Chaque traduction le réinitialise ; les autres applications peuvent le prolonger. Seul le modèle choisi est déchargé et se recharge pour traduire.", "Modèle chargé", "Modèle déchargé", "Ollama est arrêté ou inaccessible", "En attente des traductions en cours", "Libération de la mémoire du modèle"],
			de: ["Modellspeicher freigeben", "Nach Leerlauf freigeben", "Automatische Freigabe deaktivieren", "Gilt nach dem Speichern für das geladene Modell. Jede Übersetzung startet die Wartezeit neu; andere Apps können sie verlängern. Nur das gewählte Modell wird entladen und bei der nächsten Übersetzung geladen.", "Modell geladen", "Modell entladen", "Ollama läuft nicht oder ist nicht erreichbar", "Warten auf laufende Übersetzungen", "Modellspeicher wird freigegeben"],
			ru: ["Освободить память модели", "Освобождать после простоя", "Отключить автоосвобождение", "Применяется к загруженной модели после сохранения. Каждый перевод перезапускает отсчёт; другие приложения тоже могут его продлить. Выгружается только выбранная модель, при следующем переводе она загрузится снова.", "Модель загружена", "Модель выгружена", "Ollama не запущен или недоступен", "Ожидание завершения текущих переводов", "Освобождение памяти модели"],
		};
		function memoryLabel(key, lang) { return (MEMORY_LABELS[lang] || MEMORY_LABELS.en)[MEMORY_KEYS.indexOf(key)]; }
		function localLabel(phase, lang) {
			if (MEMORY_KEYS.indexOf(phase) >= 0) return memoryLabel(phase, lang);
			var index = LOCAL_PHASES.indexOf(phase); return (LOCAL_LABELS[lang] || LOCAL_LABELS.en)[index < 0 ? 0 : index];
		}
		function localOrigin(p) {
			try { var u = new URL(p && p.baseURL); return p.type === "openai" && u.protocol === "http:" &&
				["localhost", "127.0.0.1", "[::1]"].indexOf(u.hostname) >= 0 && u.port === "11434" && /^\/v1\/?$/.test(u.pathname) && !u.username && !u.password && !u.search && !u.hash ? u.origin : null; }
			catch (e) { return null; }
		}
		function useDraft(key, initial) {
			var pair = useState(key in draft ? draft[key] : initial);
			if (!(key in draft)) draft[key] = pair[0];
			var set = function (next) {
				// Read the updater's base from the draft, not from this render's value,
				// so two updates in one tick compose the way React's own do.
				var resolved = typeof next === "function" ? next(draft[key]) : next;
				draft[key] = resolved;
				pair[1](resolved);
			};
			return [pair[0], set];
		}

		function ProviderSection() {
			var s = useStore();
			var t = UI_TEXT[s.lang] || UI_TEXT.en;
			// The last known config is part of the draft: a remount paints the panel
			// immediately instead of the "host half is not loaded" notice, and the
			// effect below replaces it with the fresh answer.
			var pair = useDraft("cfg", null);
			var cfg = pair[0], setCfg = pair[1];
			var msgPair = useDraft("msg", "");
			var msg = msgPair[0], setMsg = msgPair[1];
			var testPair = useState(function () { return new Map(); });
			var testStates = testPair[0], setTestStates = testPair[1];
			function setTestState(id, value) {
				setTestStates(function (previous) {
					var next = new Map(previous);
					if (value) next.set(id, value);
					else next.delete(id);
					return next;
				});
			}
			var localPair = useDraft("localJob", null);
			var localJob = localPair[0];
			var localJobRef = useState(function () { return { current: localJob && localJob.id }; })[0];
			function setLocalJob(job) { localJobRef.current = job && job.id; localPair[1](job); }
			var modelsPair = useDraft("models", null);
			var models = modelsPair[0], setModels = modelsPair[1];
			var modelMenuPair = useDraft("modelMenu", null); var modelMenu = modelMenuPair[0], setModelMenu = modelMenuPair[1];
			var dshMenuPair = useDraft("dshMenu", false); var dshMenu = dshMenuPair[0], setDshMenu = dshMenuPair[1];
			useEffect(function () {
				var alive = true;
				var tries = 0;
				function attempt() {
					if (!alive) return;
					fetch("/_xlate/config").then(function (r) {
						if (!r.ok) throw new Error("HTTP " + r.status);
						return r.json();
					}).then(function (c) { if (alive) { acceptTranslationContext(c); setCfg(c); } })
						.catch(function () {
							if (!alive) return;
							tries++;
							if (tries < 15) { setTimeout(attempt, 1500); }
							else { setCfg(null); }
						});
				}
				attempt();
				return function () { alive = false; };
			}, []);
			useEffect(function () {
				var alive = true;
				fetch("/_xlate/models").then(function (r) { return r.json(); })
					.then(function (j) { if (alive) setModels(j && Array.isArray(j.models) ? j.models : []); })
					.catch(function () { if (alive) setModels([]); });
				return function () { alive = false; };
			}, []);
			// Local-model download flow: pull state + custom-model input + polling.
			var pullPair = useDraft("pull", null);
			var pull = pullPair[0], setPull = pullPair[1];
			var customPair = useDraft("customModel", "");
			var customModel = customPair[0], setCustomModel = customPair[1];
			var showPullPair = useDraft("showPull", false);
			var showPull = showPullPair[0], setShowPull = showPullPair[1];
			// Mutable ref to the latest cfg: synced every render and read by the
			// actions below so fast consecutive operations never act on a stale
			// closure copy (Important-3). Declared before the cfg===null guard so
			// the hook count/order stays stable across renders (Critical-1).
			var cfgRefPair = useState(function () { return { current: null }; });
			var cfgRef = cfgRefPair[0];
			cfgRef.current = cfg;
			// Monotonic save sequence: a stale /_xlate/config POST response must
			// not overwrite a newer optimistic state (Important-3/4).
			var seqRefPair = useState(function () { return { current: 0 }; });
			var seqRef = seqRefPair[0];
			var localSeq = useState(function () { return { current: 0 }; })[0];
			async function testProvider(id, sequence) {
				var testSequence = (providerTestSequence[id] || 0) + 1;
				providerTestSequence[id] = testSequence;
				var provider = cfgRef.current.providers[id] || {};
				var signature = providerFingerprint(provider);
				setTestState(id, { phase: "testing", text: t.testing, signature: signature });
				var result, failure;
				try {
					result = await fetchWithTimeout("/_xlate/translate", {
						method: "POST", headers: { "Content-Type": "application/json" },
						body: JSON.stringify({ text: "Hello world, connection test. [" + Date.now().toString(36) + "]", target: s.lang, provider: id })
					}, 135000, readJsonResponse);
				} catch (error) {
					failure = error;
				}
				if (providerTestSequence[id] !== testSequence) return;
				var current = cfgRef.current.providers[id] || {};
				if ((sequence !== undefined && sequence !== localSeq.current)
					|| providerFingerprint(current) !== signature
					|| (result && result.providerSignature && result.providerSignature !== signature)
					|| (result && result.model && provider.model && result.model !== provider.model)) {
					setTestState(id, null);
					return;
				}
				var ok = !!(result && result.ok);
				var model = (result && result.model) || provider.model;
				recordCheck(id, ok, model, signature);
				if (ok) stats.lastError = null;
				var reason = failure ? failure.message : result && result.error;
				var message = ok ? t.connOk + " ✓ (" + providerLabel(id, provider, t) + (model ? " · " + model : "") + ")"
					: t.connFail + (reason ? ": " + reason : "");
				setMsg(message);
				setTestState(id, { phase: ok ? "ok" : "fail", text: message, signature: signature });
			}
			function prepareLocal(allowSetup, testAfter, downloadOnly) {
				var sequence = ++localSeq.current;
				return fetch("/_xlate/local/prepare", { method: "POST", headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ allowInstall: allowSetup === true, allowDownload: allowSetup === true || downloadOnly === true }) })
					.then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || "HTTP " + r.status); return j; }); })
					.then(function (j) { if (sequence !== localSeq.current) return; setLocalJob(j.job); if (testAfter) return testProvider("openai", sequence); })
					.catch(function (e) { if (sequence === localSeq.current) setMsg(localLabel("error", s.lang) + ": " + (e.message || e)); });
			}
			var localProvider = cfg && cfg.providers && cfg.providers.openai;
			var memoryPair = useState(null), memory = memoryPair[0], setMemory = memoryPair[1];
			var localKey = localOrigin(localProvider) && localProvider.model ? localProvider.baseURL + "|" + localProvider.model : "";
			useEffect(function () {
				if (!localKey) { setMemory(null); return; }
				var alive = true;
				function refresh() {
					fetch("/_xlate/local/status").then(function (r) { return r.json(); }).then(function (j) {
						if (!alive) return;
						setMemory(j.memory || null);
						if (j.job) setLocalJob(j.job);
					}).catch(function () {});
				}
				refresh();
				var timer = setInterval(refresh, 5000);
                if (timer && typeof timer.unref === "function") timer.unref();
				return function () { alive = false; clearInterval(timer); };
			}, [localKey]);
			function releaseLocal() {
				var sequence = ++localSeq.current;
				var provider = cfgRef.current.providers.openai;
				return fetch("/_xlate/local/release", { method: "POST", headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ model: provider.model, baseURL: provider.baseURL }) })
					.then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || "HTTP " + r.status); return j; }); })
					.then(function (j) { if (sequence === localSeq.current) setLocalJob(j.job); })
					.catch(function (e) { if (sequence === localSeq.current) setMsg(memoryLabel("release", s.lang) + ": " + (e.message || e)); });
			}
			useEffect(function () {
				if (!localJob || !localJob.running) return;
				var alive = true;
				var timer = setInterval(function () {
					fetch("/_xlate/local/status?id=" + encodeURIComponent(localJob.id)).then(function (r) { return r.json(); }).then(function (j) {
						if (alive && j.job && localJobRef.current === localJob.id) { setLocalJob(j.job); if (j.memory) setMemory(j.memory); }
					}).catch(function () {});
				}, 750);
				return function () { alive = false; clearInterval(timer); };
			}, [localJob ? localJob.id + "|" + localJob.running : ""]);
			useEffect(function () { return function () { localSeq.current++; }; }, []);
			// Add/edit inline form state. Lives here (not in a nested component,
			// and before the cfg guard) so re-renders — including the cfg=null →
			// cfg=value transition — never reset or reorder what the user types;
			// useDraft additionally keeps it across the remount a language change
			// causes (see the draft block above).
			var addingPair = useDraft("adding", false);
			var adding = addingPair[0], setAdding = addingPair[1];
			var editingIdPair = useDraft("editingId", null);
			var editingId = editingIdPair[0], setEditingId = editingIdPair[1];
			var formTypePair = useDraft("formType", "openai"); var formType = formTypePair[0], setFormType = formTypePair[1];
			var formProviderPair = useDraft("formProvider", ""); var formProvider = formProviderPair[0], setFormProvider = formProviderPair[1];
			var formProviderMenuPair = useDraft("formProviderMenu", false); var formProviderMenu = formProviderMenuPair[0], setFormProviderMenu = formProviderMenuPair[1];
			var formModelMenuPair = useDraft("formModelMenu", false); var formModelMenu = formModelMenuPair[0], setFormModelMenu = formModelMenuPair[1];
			var formBaseURLPair = useDraft("formBaseURL", ""); var formBaseURL = formBaseURLPair[0], setFormBaseURL = formBaseURLPair[1];
			var clearKeyPair = useDraft("clearApiKey", false); var clearApiKey = clearKeyPair[0], setClearApiKey = clearKeyPair[1];
			var formApiKeyPair = useDraft("formApiKey", ""); var formApiKey = formApiKeyPair[0], setFormApiKey = formApiKeyPair[1];
			var formApiKeyEnvPair = useDraft("formApiKeyEnv", ""); var formApiKeyEnv = formApiKeyEnvPair[0], setFormApiKeyEnv = formApiKeyEnvPair[1];
			var formModelPair = useDraft("formModel", ""); var formModel = formModelPair[0], setFormModel = formModelPair[1];
			// On mount, resume an in-flight download so re-entering settings
			// shows the live progress without pressing "+" again (2026-08-25).
			useEffect(function () {
				var alive = true;
				fetch("/_xlate/model/pull-status").then(function (r) { return r.json(); })
					.then(function (j) {
						if (!alive || !j || !Array.isArray(j.jobs)) return;
						var active = null;
						for (var i = 0; i < j.jobs.length; i++) {
							if (!j.jobs[i].done && !j.jobs[i].error) { active = j.jobs[i]; break; }
						}
						if (active) setPull({ model: active.model, status: active.status, percent: active.percent, done: active.done, error: active.error });
					})
					.catch(function () {});
				return function () { alive = false; };
			}, []);
			useEffect(function () {
				if (!pull || pull.done || pull.error) return undefined;
				var alive = true;
				var timer = setInterval(function () {
					fetch("/_xlate/model/pull-status").then(function (r) { return r.json(); })
						.then(function (j) {
							if (!alive) return;
							var job = null;
							if (j && Array.isArray(j.jobs)) {
								for (var i = 0; i < j.jobs.length; i++) {
									if (j.jobs[i].model === pull.model) { job = j.jobs[i]; break; }
								}
							}
							if (!job) return;
							setPull({ model: job.model, status: job.status, percent: job.percent, done: job.done, error: job.error });
							if (job.done || job.error) {
								fetch("/_xlate/models").then(function (r) { return r.json(); })
									.then(function (mj) { if (alive && mj) setModels(mj.models || []); }).catch(function () {});
								fetch("/_xlate/config").then(function (r) { return r.json(); })
									.then(function (c) { if (alive) { acceptTranslationContext(c); setCfg(c); } }).catch(function () {});
							}
						})
						.catch(function () {});
				}, 1000);
				return function () { alive = false; clearInterval(timer); };
			}, [pull ? pull.model + (pull.done ? "|1" : "|0") + (pull.error ? "|1" : "|0") : ""]);
			if (cfg === null) {
				return createElement("div", { className: "xl-note" }, t.providerUnavailable);
			}
			// Optimistically merge a patch into the live cfg so consecutive
			// operations (delete A then delete B) each see the previous edit,
			// and the UI reflects changes immediately instead of after the POST
			// round-trip (Important-3). Handles the `_full` full-replace form.
			var applyLocal = function (patch) {
				var cur = cfgRef.current || {};
				var next = Object.assign({}, cur);
				if (Array.isArray(patch.chain)) next.chain = patch.chain.slice();
				if (patch.localModel) next.localModel = Object.assign({}, cur.localModel || {}, patch.localModel);
				if (patch.providers && typeof patch.providers === "object") {
					var pv = patch.providers;
					if (pv._full && pv._full._full === true) {
						var fm = pv._full, nprov = {}, fkeys = Object.keys(fm);
						for (var i = 0; i < fkeys.length; i++) {
							if (fkeys[i] !== "_full") nprov[fkeys[i]] = fm[fkeys[i]];
						}
						next.providers = nprov;
					} else {
						var mprov = Object.assign({}, cur.providers || {});
						var pkeys = Object.keys(pv);
						for (var k = 0; k < pkeys.length; k++) {
							mprov[pkeys[k]] = Object.assign({}, mprov[pkeys[k]] || {}, pv[pkeys[k]]);
						}
						next.providers = mprov;
					}
				}
				cfgRef.current = next;
				setCfg(next);
			};
			// Persist a validated config patch through the /_xlate/config route
			// (Task 5). Checks r.ok so a 500 (JSON error body) never replaces the
			// live config (Important-4), and drops stale responses via seqRef so a
			// slow earlier save cannot clobber a newer one (Important-3).
			var saveCfg = function (patch, okMsg) {
				var seq = ++seqRef.current;
				fetch("/_xlate/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) })
					.then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
					.then(function (c) {
						if (seq !== seqRef.current) return;
						acceptTranslationContext(c);
						cfgRef.current = c;
						setCfg(c);
						if (okMsg) setMsg(okMsg);
					})
					.catch(function (e) {
						if (seq !== seqRef.current) return;
						setMsg((t.providerSaveError || t.connFail) + ": " + (e && e.message ? e.message : e));
						// Resync with the host truth so a failed save doesn't leave
						// the optimistic state permanently divergent.
						fetch("/_xlate/config").then(function (r) { return r.json(); })
							.then(function (c) { if (c && seq === seqRef.current) { acceptTranslationContext(c); cfgRef.current = c; setCfg(c); } })
							.catch(function () {});
					});
			};
			var startPull = function (m) {
				if (!m || !m.trim()) return;
				var name = m.trim();
				// Download intent prepares an existing service first. Software install
				// still needs the separately labelled setup button if Ollama is absent.
				pickModel(name).then(function (saved) { if (saved) prepareLocal(false, false, true); });
			};
			var pickModel = function (m) {
				if (!m) return;
				var cur = cfgRef.current || {};
				var openai = (cur.providers && cur.providers.openai) || {};
				applyLocal({ providers: { openai: { model: m } } });
				setModelMenu(null);
				return fetch("/_xlate/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ providers: { openai: { model: m } } }) })
					.then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
					.then(function (c) { acceptTranslationContext(c); cfgRef.current = c; setCfg(c); return c; })
					.catch(function (e) {
						// Do not leave the chip showing a model the host never stored.
						setMsg((t.providerSaveError || t.connFail) + ": " + (e && e.message ? e.message : e));
						fetch("/_xlate/config").then(function (r) { return r.json(); })
							.then(function (c) { if (c) { acceptTranslationContext(c); cfgRef.current = c; setCfg(c); } })
							.catch(function () {});
					});
			};
			var downloadButtons = function () {
				return createElement("div", null,
					createElement("div", { style: { display: "flex", gap: "6px", marginTop: "4px", flexWrap: "wrap", alignItems: "center" } },
						createElement("button", { className: "xl-btn", type: "button", onClick: function () { startPull("qwen2.5:7b"); } }, t.downloadModel + " qwen2.5:7b (" + t.recommended + ")"),
						createElement("button", { className: "xl-btn", type: "button", onClick: function () { startPull("qwen2.5:14b"); } }, t.downloadModel + " qwen2.5:14b")),
					createElement("div", { style: { display: "flex", gap: "6px", marginTop: "6px", alignItems: "center" } },
						createElement("input", {
							type: "text", className: "xl-cfg", style: { flex: "1", padding: "4px 6px", fontSize: "11.5px" },
							placeholder: t.otherModel + " (qwen3:8b)", value: customModel,
							onChange: function (e) { setCustomModel(e.target.value); }
						}),
						createElement("button", { className: "xl-btn", type: "button", onClick: function () { startPull(customModel); } }, t.startDownload)));
			};
			// (the local-model picker now renders inside its provider row — see modelPanel)
			var actions = {
				reorder: function (from, to) {
					var chain = cfgRef.current.chain.slice();
					var i = chain.indexOf(from), j = chain.indexOf(to);
					if (i < 0 || j < 0) return;
					chain.splice(i, 1);
					// Removing the dragged item shifts later indexes down by one
					// (Important-2: dragging down produced a wrong ordering).
					if (i < j) j--;
					chain.splice(j, 0, from);
					applyLocal({ chain: chain });
					saveCfg({ chain: chain });
				},
				move: function (id, dir) {
					var chain = cfgRef.current.chain.slice();
					var i = chain.indexOf(id);
					if (i < 0) return;
					var j = i + dir;
					if (j < 0 || j >= chain.length) return;
					chain[i] = chain[j]; chain[j] = id;
					applyLocal({ chain: chain });
					saveCfg({ chain: chain });
				},
				toggle: function (id, on) {
					var patch = { providers: {} };
					patch.providers[id] = { enabled: on };
					applyLocal(patch);
					saveCfg(patch);
				},
				toggleModelMenu: function (id) {
					setModelMenu(function (v) { return v === id ? null : id; });
				},
				addToChain: function (id) {
					var chain = (cfgRef.current.chain || []).slice();
					if (chain.indexOf(id) >= 0) return;
					chain.push(id);
					applyLocal({ chain: chain });
					saveCfg({ chain: chain });
				},
				removeFromChain: function (id) {
					var chain = (cfgRef.current.chain || []).filter(function (x) { return x !== id; });
					applyLocal({ chain: chain });
					saveCfg({ chain: chain });
				},
				test: function (id) {
					if (id === "openai" && localOrigin(cfgRef.current.providers.openai)) prepareLocal(false, true);
					else testProvider(id);
				},
				edit: function (id) {
					var p = cfgRef.current.providers && cfgRef.current.providers[id];
					if (!p) return;
					setAdding(false);
					setEditingId(id);
					setFormType(p.type || "openai");
					setFormBaseURL(p.baseURL || "");
					setFormApiKey("");
					setClearApiKey(false);
					setFormApiKeyEnv(p.apiKeyEnv || "");
					var presetForEntry = null;
					for (var pi = 0; pi < PROVIDER_PRESETS.length; pi++) {
						if (PROVIDER_PRESETS[pi].baseURL === (p.baseURL || "")) { presetForEntry = PROVIDER_PRESETS[pi]; break; }
					}
					setFormProvider(presetForEntry ? presetForEntry.name : id);
					setFormProviderMenu(false);
					setFormModelMenu(false);
					setFormModel(p.model || "");
				},
				del: function (id) {
					var chain = cfgRef.current.chain.filter(function (x) { return x !== id; });
					var providers = Object.assign({}, cfgRef.current.providers);
					delete providers[id];
					// Full-replace convention: the marker `_full: true` lives
					// INSIDE the map value the client sends as `providers._full`.
					var fullMap = { _full: true };
					var keys = Object.keys(providers);
					for (var i = 0; i < keys.length; i++) {
						fullMap[keys[i]] = providers[keys[i]];
					}
					applyLocal({ providers: { _full: fullMap }, chain: chain });
					saveCfg({ providers: { _full: fullMap }, chain: chain }, t.providerDeleted);
				},
			};

			// Provider names are a suggestion list, not a constraint: typing any name
			// keeps the endpoint fields under the user's control, and a name that
			// matches a known provider fills them in.
			var presetByName = function (name) {
				var want = String(name || "").trim().toLowerCase();
				for (var i = 0; i < PROVIDER_PRESETS.length; i++) {
					if (PROVIDER_PRESETS[i].name.toLowerCase() === want) return PROVIDER_PRESETS[i];
				}
				return null;
			};
			// The model list belongs to one provider: with none chosen there is nothing
			// to offer, and the model button stays disabled rather than dumping every
			// model this endpoint type knows about.
			var modelsForProvider = function (name) {
				var pp = presetByName(name);
				return pp ? pp.models : [];
			};
			var onProviderChange = function (value) {
				setFormProvider(value);
				var pp = presetByName(value);
				if (!pp) return;
				setFormType(pp.type);
				setFormBaseURL(pp.baseURL);
				setFormApiKeyEnv(pp.env);
				// One auth source at a time: a preset that names an env var takes over
				// from a literal key typed a moment ago (apiKeyEnv wins host-side, so
				// keeping both would silently ignore the key).
				if (pp.env) setFormApiKey("");
				if (pp.models.length && pp.models.indexOf(formModel.trim()) < 0) setFormModel(pp.models[0]);
			};
			var submitForm = function () {
				var model = formModel.trim();
				if (!model || !formBaseURL.trim()) return;
				// The model name IS this provider's name; a second provider on the same
				// model gets a numeric suffix so ids stay unique.
				var id = editingId || model;
				var nth = 2;
				while (!editingId && cfgRef.current.providers && cfgRef.current.providers[id]) {
					id = model + "-" + nth;
					nth++;
				}
				var existing = cfgRef.current.providers && cfgRef.current.providers[id];
				var providers = {};
				providers[id] = {
					type: formType,
					baseURL: formBaseURL.trim(),
					...(formApiKey.trim() ? { apiKey: formApiKey.trim() } : clearApiKey ? { apiKey: null } : {}),
					apiKeyEnv: formApiKeyEnv.trim() === "" ? null : formApiKeyEnv.trim(),
					model: formModel.trim(),
					enabled: existing ? existing.enabled !== false : true,
				};
				var chain = cfgRef.current.chain.slice();
				if (!editingId && chain.indexOf(id) < 0) chain.push(id);
				applyLocal({ providers: providers, chain: chain });
				saveCfg({ providers: providers, chain: chain }, t.providerSaved);
				setAdding(false);
				setEditingId(null);
				setFormApiKey("");
			};
			var startAdd = function () {
				setDshMenu(false);
				setAdding(true);
				setEditingId(null);
				setFormType("openai");
				setFormBaseURL("");
				setFormApiKey("");
				setClearApiKey(false);
				setFormApiKeyEnv("");
				setFormProvider("");
				setFormModel("");
				setFormProviderMenu(false);
				setFormModelMenu(false);
			};
			var cancelForm = function () {
				setAdding(false);
				setEditingId(null);
				setFormApiKey("");
				setClearApiKey(false);
			};

			var chain = Array.isArray(cfg.chain) ? cfg.chain : [];
			var provs = cfg.providers || {};

			// ---- inherit the harness's own providers ------------------------
			// DSH already knows its endpoints (llm-pi-ai.providers in the active
			// profile) and where their keys live (.credentials.yaml). The host
			// exposes them as read-only `source: 'dsh'` entries and re-reads them on
			// demand, so the one-click path is: rescan, then add — never retype a base
			// URL or a key per provider.
			var dshAll = Object.keys(provs).filter(function (id) { return provs[id] && provs[id].source === "dsh"; });
			var dshAvailable = dshAll.filter(function (id) { return chain.indexOf(id) < 0; });
			// The host already merges the harness's providers into the config it serves,
			// so they show up in the "available providers" list without being asked for.
			// What the button adds is the RE-READ: editing the active DSH profile (or
			// fixing the home the host looks at) otherwise needs a web restart.
			var rescanDsh = function () {
				setMsg(t.dshRescanning);
				fetch("/_xlate/dsh-scan", { method: "POST" }).then(function (r) { return r.json(); })
					.then(function (c) {
						// The route's own refusal, such as an expired login, is not a failed translation chain.
						if (c && c.ok === false && c.error) { setMsg(c.error); return; }
						if (!c || !c.providers) throw new Error("bad scan response");
						acceptTranslationContext(c);
						cfgRef.current = c;
						setCfg(c);
						var d = c.dshScan || {};
						var found = (d.providers || []).length;
						setMsg(found
							? t.dshRescanDone + " · " + found
							: t.dshImportEmpty + (d.sourcePath ? " · " + d.sourcePath : (d.home ? " · " + d.home + "/settings.yaml" : "")) + (d.error ? " · " + d.error : ""));
					})
					.catch(function (e) { setMsg(t.connFail + ": " + (e && e.message ? e.message : e)); });
			};
			var addAllDsh = function () {
				var next = chain.slice();
				dshAvailable.forEach(function (id) { if (next.indexOf(id) < 0) next.push(id); });
				applyLocal({ chain: next });
				saveCfg({ chain: next });
			};

			// Local-model menu: opened by the chip on the endpoint's own row and
			// rendered inline directly under it, so nothing floats, clips or has to be
			// repositioned. The download controls live here too — they belong to the
			// model list they extend, not to a separate block.
			var openaiCfg = provs.openai || {};
			var openaiBase = openaiCfg.baseURL || "http://localhost:11434/v1";
			var isOllama = openaiBase.indexOf("localhost") >= 0 || openaiBase.indexOf("127.0.0.1") >= 0;
			var modelPanel = null;
			if (modelMenu === "openai") {
				// The download state belongs to the panel, not to the "a model is
				// installed" case: with an empty list the picker shows nothing but the
				// download buttons, and that is exactly when progress and failures have
				// to be visible (Ollama down used to be a silent black hole).
				var pullArea = null;
				if (pull && !pull.done && !pull.error) {
					var stText = t.downloading;
					// Ollama reports layer downloads as status "pulling sha256:…",
					// not "downloading" — show the percentage whenever bytes move.
					if (pull.status === "verifying sha256 digest" || pull.status === "writing manifest") stText = t.verifying;
					else if (pull.percent > 0) stText = t.downloading + " " + pull.percent + "%";
					pullArea = createElement("div", null,
						createElement("div", { className: "xl-note" }, pull.model + " · " + stText),
						createElement("div", { className: "xl-progress" },
							createElement("div", { className: "xl-progress-bar", style: { width: (pull.percent || 0) + "%" } })));
				} else if (pull && pull.done) {
					pullArea = createElement("div", { className: "xl-note" }, t.pullDone + " ✓ " + pull.model);
				} else if (pull && pull.error) {
					pullArea = createElement("div", null,
						createElement("div", { className: "xl-err" }, t.pullError + ": " + pull.error),
						downloadButtons());
				} else if (showPull && isOllama) {
					pullArea = downloadButtons();
				}
				var modelList = null;
				if (models === null) {
					modelList = createElement("div", { className: "xl-note" }, t.loadingModels);
				} else if (models.length === 0) {
					modelList = createElement("div", null,
						createElement("div", { className: "xl-note" }, t.noLocalModel + " · " + t.installPrompt),
						pullArea || downloadButtons());
				} else {
					modelList = createElement("div", null,
						createElement("div", { className: "xl-model-menu" }, models.map(function (m) {
							var active = (openaiCfg.model || "") === m;
							return createElement("button", {
								key: m, type: "button",
								className: "xl-model-item" + (active ? " xl-model-item-active" : ""),
								onClick: function () { pickModel(m); }
							}, m);
						})),
						createElement("div", { style: { display: "flex", gap: "6px" } },
							isOllama ? createElement("button", {
								className: "xl-btn", type: "button",
								onClick: function () { setShowPull(function (v) { return !v; }); }
							}, t.downloadModel + " …") : null,
							createElement("button", {
								className: "xl-btn", type: "button",
								onClick: function () { setModelMenu(null); }
							}, t.providerCancel)),
						pullArea);
				}
				modelPanel = createElement("div", { className: "xl-model-panel", key: "xl-model-panel" }, modelList);
			}
			var rows = [];
			chain.forEach(function (id) {
				rows.push(createProviderRow(id, chain, provs, cfg, t, actions, testStates.get(id)));
				if (modelMenu === id) rows.push(modelPanel);
			});

			var formArea = null;
			if (adding || editingId) {
				formArea = createElement("div", { className: "xl-add-form" },
				// 类型 first: it decides which providers the next row can offer.
				createElement("label", { className: "xl-form-row" },
					createElement("span", { className: "xl-form-label" }, t.providerType),
					createElement("select", {
						className: "xl-sel", style: { flex: "1 1 auto" }, value: formType,
						onChange: function (e) { setFormType(e.target.value); setFormProvider(""); }
					},
						createElement("option", { value: "openai" }, t.providerOpenAICompat),
						createElement("option", { value: "anthropic" }, "Anthropic"))),
				// 提供方 next to the model name: pick a known one to prefill, or keep 自己填 and
				// type everything. The model name doubles as this provider's name.
				createElement("label", { className: "xl-form-row" },
				createElement("span", { className: "xl-form-label" }, t.providerPreset),
				createElement("span", { className: "xl-form-field", style: { flex: "0 0 150px" } },
					createElement("input", {
						className: "xl-cfg", placeholder: t.presetCustom, value: formProvider,
						onChange: function (e) { onProviderChange(e.target.value); }
					}),
					createElement("button", {
						className: "xl-caret", type: "button", title: t.providerPreset,
						onClick: function () { setFormProviderMenu(function (v) { return !v; }); }
					}, "▾"),
					// A boxed menu under the field, not a cloud of chips and not the browser's
					// own suggestion list (which filters itself by the current value).
					formProviderMenu ? createElement("div", { className: "xl-menu" },
						PROVIDER_PRESETS.map(function (pp) {
							if (pp.type !== formType) return null;
							return createElement("button", {
								key: pp.name, type: "button",
								className: "xl-menu-item" + (pp.name === formProvider ? " xl-menu-item-active" : ""),
								onClick: function () { onProviderChange(pp.name); setFormProviderMenu(false); }
							}, pp.name);
						}),
						createElement("div", { className: "xl-menu-note" }, t.providerHint)) : null),
				createElement("span", { className: "xl-form-field", style: { flex: "1 1 auto" } },
					createElement("input", {
						className: "xl-cfg", placeholder: t.providerModel, value: formModel,
						onChange: function (e) { setFormModel(e.target.value); }
					}),
					createElement("button", {
						className: "xl-caret", type: "button", title: t.providerModel,
						disabled: !presetByName(formProvider),
						onClick: function () { if (presetByName(formProvider)) setFormModelMenu(function (v) { return !v; }); }
					}, "▾"),
					// Only reachable once a provider is known, so the list is always that one
					// provider's models.
					formModelMenu && presetByName(formProvider) ? createElement("div", { className: "xl-menu" },
						modelsForProvider(formProvider).map(function (m) {
							return createElement("button", {
								key: m, type: "button",
								className: "xl-menu-item" + (m === formModel ? " xl-menu-item-active" : ""),
								onClick: function () { setFormModel(m); setFormModelMenu(false); }
							}, m);
						}),
						createElement("div", { className: "xl-menu-note" }, t.modelHint)) : null)),
				createElement("label", { className: "xl-form-row" },
					createElement("span", { className: "xl-form-label" }, t.providerBaseURL),
					createElement("input", {
						className: "xl-cfg", placeholder: "https://api.example.com/v1", value: formBaseURL,
						onChange: function (e) { setFormBaseURL(e.target.value); }
					})),
				createElement("label", { className: "xl-form-row" },
					createElement("span", { className: "xl-form-label" }, t.providerApiKey),
					// No env badge here: the apiKeyEnv a preset fills in is an
					// implementation detail of that endpoint, and the saved row shows an
					// env:NAME badge anyway. Typing a key clears the env name (below), so
					// the key the user can see is always the one that wins.
					createElement("input", {
						type: "password", autoComplete: "new-password",
						className: "xl-cfg", placeholder: editingId && provs[editingId] && provs[editingId].hasApiKey ? t.keySaved : t.providerApiKey, value: formApiKey,
						onChange: function (e) {
							var v = e.target.value;
							setFormApiKey(v);
							setClearApiKey(false);
							if (v.trim() !== "") setFormApiKeyEnv("");
						}
					})),
                editingId && provs[editingId] && provs[editingId].hasApiKey ? createElement("label", { className: "xl-form-row" },
                    createElement("input", { type: "checkbox", checked: clearApiKey, onChange: function (event) { setClearApiKey(event.target.checked); if (event.target.checked) { setFormApiKey(""); setFormApiKeyEnv(""); } } }),
                    createElement("span", null, t.keyClear)) : null,
				createElement("div", { style: { display: "flex", gap: "6px" } },
					createElement("button", { className: "xl-btn", type: "button", onClick: submitForm }, t.providerSave),
					createElement("button", { className: "xl-btn", type: "button", onClick: cancelForm }, t.providerCancel)));
			}

			// Providers present in cfg.providers but NOT in the chain: DSH
			// auto-discovered endpoints and custom providers that were added
			// without a chain reference. Each gets an "add to chain" button so
			// DSH providers can actually be activated (chain membership IS the
			// activation for source:'dsh' — see runChainFor).
			var unused = Object.keys(provs).filter(function (id) {
				return chain.indexOf(id) < 0;
			});
			var unusedDsh = unused.filter(function (id) { return provs[id] && provs[id].source === "dsh"; });
			var unusedArea = null;
			if (unused.length > 0) {
				// The heading names what the rows are — in practice the DSH entries the
				// host discovered; the generic wording stays for a custom provider that
				// was saved without a chain reference.
				var allDsh = unusedDsh.length === unused.length;
				unusedArea = createElement("div", { className: "xl-unused", style: { marginTop: "8px" } },
					// The heading row carries the bulk action: the rows are right here, so
					// this is the one place that lists them (the old separate "inherit"
					// menu listed the same providers a second time).
					createElement("div", { style: { display: "flex", alignItems: "center", gap: "6px" } },
						createElement("div", { className: "xl-note", style: { fontWeight: 600, flex: "1 1 auto" } },
							allDsh ? t.providerDshList : t.providerUnused),
						unusedDsh.length > 1 ? createElement("button", {
							className: "xl-btn", type: "button", onClick: addAllDsh
						}, t.dshImportAll) : null),
					unused.map(function (id) {
						var up = provs[id] || {};
						var isDsh = up.source === "dsh";
						return createElement("div", { key: id, className: "xl-provider-row" },
							createElement("span", { className: "xl-provider-type" }, providerLabel(id, up, t)),
							createProviderName(id, up),
							isDsh ? createElement("span", { className: "xl-badge" }, t.providerDsh) : null,
							// A bare "+" with the wording in the tooltip: one narrow control
							// at the end of the row, same as the ↑↓/测试 cluster above.
							createElement("button", {
								className: "xl-btn xl-add-btn", type: "button",
								title: t.providerAddToChain, "aria-label": t.providerAddToChain,
								onClick: function () { actions.addToChain(id); }
							}, "+"));
					}));
			}

			return createElement("div", null,
				createElement("div", { className: "xl-note", style: { marginBottom: "2px", fontWeight: 600 } }, t.providerDrag),
				rows,
				formArea,
				adding || editingId ? null
					: createElement("button", { className: "xl-btn", type: "button", onClick: startAdd, style: { marginTop: "4px" } },
						"+ " + t.providerAdd),
				adding || editingId ? null
					: createElement("button", { className: "xl-btn", type: "button", onClick: rescanDsh, style: { marginTop: "4px", marginLeft: "6px" } },
						"↻ " + t.dshImport),
				unusedArea,
				localKey ? createElement("div", { className: "xl-local-memory", style: { marginTop: "10px" } },
					createElement("div", { className: "xl-note", role: "status" }, memory ? memoryLabel(memory.unavailable ? "unavailable" : memory.loaded ? "loaded" : "unloaded", s.lang) +
						(memory.loaded && memory.sizeBytes ? " · " + (memory.sizeBytes / 1073741824).toFixed(1) + " GiB" : "") +
						(memory.loaded && memory.active ? " · " + memoryLabel("waiting_idle", s.lang) :
						 memory.loaded && cfg.localModel && cfg.localModel.idleMinutes && Number.isFinite(Date.parse(memory.expiresAt))
						 ? " · " + memoryLabel("idle", s.lang) + " " + Math.max(0, Math.ceil((Date.parse(memory.expiresAt) - Date.now()) / 60000)) + " min" : "") : ""),
					createElement("div", { style: { display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap", marginTop: "4px" } },
						createElement("button", { type: "button", className: "xl-btn", onClick: releaseLocal,
							disabled: !!(localJob && localJob.running && /^release-/.test(localJob.id)) || !!(memory && !memory.loaded && !memory.active) }, memoryLabel("release", s.lang)),
						createElement("label", null, memoryLabel("idle", s.lang) + " ",
							createElement("select", { className: "xl-sel", "aria-label": memoryLabel("idle", s.lang),
								value: cfg.localModel ? cfg.localModel.idleMinutes : 5,
								 onChange: function (e) { var patch = { localModel: { idleMinutes: Number(e.target.value) } }; applyLocal(patch); saveCfg(patch); } },
								[1, 5, 10, 30, 60, 0].map(function (minutes) { return createElement("option", { key: minutes, value: minutes }, minutes ? minutes + " min" : memoryLabel("never", s.lang)); })))),
					createElement("div", { className: "xl-note", style: { marginTop: "4px" } }, memoryLabel("hint", s.lang))) : null,
				localJob && !(localJob.phase === "ready" && memory && !memory.loaded) && localProvider && localJob.model === localProvider.model && localJob.origin === localOrigin(localProvider)
					? createElement("div", { className: "xl-local-status", role: "status", style: { marginTop: "8px" } },
						createElement("div", { className: "xl-note" }, localLabel(localJob.phase === "error" && /^release-/.test(localJob.id) ? "release" : localJob.phase, s.lang) + " · " + localJob.model +
							(localJob.percent !== null && localJob.phase.indexOf("downloading") === 0 ? " · " + localJob.percent + "%" : "") +
							(localJob.completed ? " · " + (localJob.completed / 1048576).toFixed(1) + " MB" + (localJob.total ? " / " + (localJob.total / 1048576).toFixed(1) + " MB" : "") : "")),
						localJob.running ? createElement("div", { className: "xl-progress" }, createElement("div", { className: "xl-progress-bar", style: { width: (localJob.percent === null ? 15 : localJob.percent) + "%" } })) : null,
						localJob.error ? createElement("div", { className: "xl-warn" }, localJob.error) : null,
						!localJob.running && !/^release-/.test(localJob.id) && (localJob.phase === "needs_model" || localJob.phase === "error" || (localJob.phase === "needs_install" && localJob.canInstall))
							? createElement("button", { className: "xl-btn", onClick: function () { prepareLocal(true, true); } }, localLabel(localJob.phase === "error" ? "retry" : "setup", s.lang)) : null,
						localJob.phase === "needs_install" && !localJob.canInstall ? createElement("a", { href: "https://ollama.com/download", target: "_blank", rel: "noreferrer" }, localLabel("manual", s.lang)) : null)
					: null,
				msg ? createElement("div", { className: "xl-note", style: { marginTop: "6px" } }, msg) : null);
		}

		// A small open book, drawn inline: the plugin must not depend on a platform
		// glyph (or on a DSH release that ships the settings.section.icon seat) for
		// users to recognize the section.
		var NAV_GLYPH_SVG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">'
			+ '<path d="M8 3.3C6.9 2.5 5.5 2.1 4 2.1H2.6v10.2H4c1.5 0 2.9.4 4 1.2 1.1-.8 2.5-1.2 4-1.2h1.4V2.1H12c-1.5 0-2.9.4-4 1.2Z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>'
			+ '<path d="M8 3.3v10.2" stroke="currentColor" stroke-width="1.2"/></svg>';

		// Swap this plugin's own glyph into its settings nav cell. The cell is shell
		// chrome, so the match is deliberately narrow: a button inside a <nav> whose
		// last element carries exactly the section title registered above. The
		// marker attribute makes it idempotent (React re-renders must not stack
		// replacements), and a missing glyph degrades to the shell's own.
		//
		// The shell's own glyph is HIDDEN, never removed: React keeps a reference to
		// that node, and taking it out of the tree behind React's back means React
		// can later patch or remove a detached node (NotFoundError on removeChild).
		// A sibling in the same slot looks identical and leaves React's tree intact.
		function shellNavIcon(btn) {
			// The SHELL's svg, never ours: once the holder is in place it comes first
			// in document order, so a plain querySelector('svg') returns the book — and
			// the next pass then hides the plugin's own glyph. That is exactly how the
			// nav icon disappeared after the first pass (fixed in 1.2.1).
			var kids = btn.children || [];
			for (var i = 0; i < kids.length; i++) {
				var tag = (kids[i].tagName || "").toLowerCase();
				if (tag === "svg" && !kids[i].hasAttribute("data-xl-nav-glyph-svg")) return kids[i];
			}
			var nested = btn.querySelectorAll ? btn.querySelectorAll("svg") : [];
			for (var j = 0; j < nested.length; j++) {
				if (!nested[j].hasAttribute("data-xl-nav-glyph-svg")) return nested[j];
			}
			return null;
		}

		function decorateSettingsGlyph() {
			if (typeof document === "undefined") return;
			var st = UI_TEXT[store.lang] || UI_TEXT.en;
			var title = (st.sectionTitle || "").trim();
			if (!title) return;
			var navs = document.querySelectorAll("nav");
			for (var i = 0; i < navs.length; i++) {
				var buttons = navs[i].querySelectorAll("button");
				for (var j = 0; j < buttons.length; j++) {
					var btn = buttons[j];
					var label = btn.lastElementChild;
					if (!label || (label.textContent || "").trim() !== title) continue;
					var svg = shellNavIcon(btn);
					if (!svg || !svg.parentNode) continue;
					if (!btn.querySelector('[data-xl-nav-glyph="1"]')) {
						var holder = document.createElement("span");
						holder.setAttribute("data-xl-nav-glyph", "1");
						// Carry the shell glyph's class over, so shell CSS that targets
						// the icon still applies to the shape standing in for it.
						var svgClass = svg.getAttribute ? svg.getAttribute("class") : null;
						if (svgClass) holder.setAttribute("class", svgClass);
						holder.style.display = "inline-flex";
						holder.innerHTML = NAV_GLYPH_SVG;
						var inner = holder.querySelector ? holder.querySelector("svg") : null;
						if (inner) inner.setAttribute("data-xl-nav-glyph-svg", "1");
						svg.parentNode.insertBefore(holder, svg);
					}
					// Self-healing: the shell may re-render its icon, and the decoration
					// must not end up showing two glyphs side by side.
					if (!svg.getAttribute || !svg.getAttribute("data-xl-nav-glyph-hidden")) {
						if (svg.setAttribute) svg.setAttribute("data-xl-nav-glyph-hidden", svg.style ? (svg.style.display || "") : "");
						if (svg.style) svg.style.display = "none";
					}
				}
			}
		}

		// Undo the DOM edit when the plugin is disposed: without this the shell keeps
		// showing this plugin's glyph after the plugin is gone.
		function undecorateSettingsGlyph() {
			if (typeof document === "undefined") return;
			var holders = document.querySelectorAll('[data-xl-nav-glyph="1"]');
			for (var i = 0; i < holders.length; i++) {
				var h = holders[i];
				if (h.parentNode) h.parentNode.removeChild(h);
			}
			var hidden = document.querySelectorAll("[data-xl-nav-glyph-hidden]");
			for (var j = 0; j < hidden.length; j++) {
				var svg = hidden[j];
				if (svg.style) svg.style.display = svg.getAttribute("data-xl-nav-glyph-hidden") || "";
				if (svg.removeAttribute) svg.removeAttribute("data-xl-nav-glyph-hidden");
			}
		}

        function GlossarySection() {
            var s = useStore(), t = UI_TEXT[s.lang] || UI_TEXT.en;
            var cfgPair = useDraft("glossaryCfg", null), cfg = cfgPair[0], setCfg = cfgPair[1];
            var draftsPair = useDraft("glossaryDrafts", {}), drafts = draftsPair[0], setDrafts = draftsPair[1];
            var msgPair = useState(""), message = msgPair[0], setMessage = msgPair[1];
            var busyPair = useState(false), busy = busyPair[0], setBusy = busyPair[1];
            var life = useState(function () { return { alive: true, sequence: 0 }; })[0];
            useEffect(function () {
                var sequence = life.sequence;
                fetch("/_xlate/config").then(function (response) { if (!response.ok) throw new Error("HTTP " + response.status); return response.json(); })
                    .then(function (value) { if (life.alive && sequence === life.sequence) { acceptTranslationContext(value); setCfg(value); } })
                    .catch(function () { if (life.alive && sequence === life.sequence) setMessage(t.providerUnavailable); });
                return function () { life.alive = false; };
            }, []);
            var glossary = cfg && cfg.glossary || { enabled: true, entries: {} };
            var text = Object.prototype.hasOwnProperty.call(drafts, s.lang) ? drafts[s.lang] : serializeGlossary(glossary.entries && glossary.entries[s.lang]);
            var enabled = glossary.enabled !== false;
            var language = LANGS.filter(function (item) { return item[0] === s.lang; })[0];
            var presetEntries = cfg && cfg.glossaryPreset && cfg.glossaryPreset.entries && cfg.glossaryPreset.entries[s.lang];
            var builtinActive = glossary.builtin === true;
            var dirty = !!cfg && text !== serializeGlossary(glossary.entries && glossary.entries[s.lang]);
            var pendingLanguages = cfg ? Object.keys(drafts).filter(function (lang) { return drafts[lang] !== serializeGlossary(glossary.entries && glossary.entries[lang]); }) : [];
            var hasPending = pendingLanguages.length > 0;
            useEffect(function () {
                if (!hasPending || typeof window.addEventListener !== "function") return;
                var beforeUnload = function (event) { event.preventDefault(); event.returnValue = ""; };
                window.addEventListener("beforeunload", beforeUnload);
                return function () { window.removeEventListener("beforeunload", beforeUnload); };
            }, [hasPending]);
            var submit = function (patch, accepted) {
                if (busy) return;
                var sequence = ++life.sequence;
                setBusy(true); setMessage("");
                fetch("/_xlate/config", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ glossary: patch }) })
                    .then(function (response) { return response.json().then(function (value) { if (!response.ok) throw new Error(value.error || "HTTP " + response.status); return value; }); })
                    .then(function (value) {
                        if (!life.alive || sequence !== life.sequence) return;
                        if (!value.glossary) throw new Error(t.glossaryUnavailable);
                        accepted(value);
                        acceptTranslationContext(value); setCfg(value);
                    }).catch(function (error) {
                        if (life.alive && sequence === life.sequence) setMessage((t.providerSaveError || t.connFail) + ": " + error.message);
                    }).finally(function () { if (life.alive && sequence === life.sequence) setBusy(false); });
            };
            var toggleBuiltin = function (event) {
                var next = event.target.checked;
                submit({ builtin: next }, function (value) {
                    if (value.glossary.builtin !== next) throw new Error(t.glossaryUnavailable);
                    setMessage(next ? t.glossaryBuiltinOn : t.glossaryBuiltinOff);
                });
            };
            var toggleCustom = function (event) {
                var next = event.target.checked;
                submit({ enabled: next }, function (value) {
                    if (value.glossary.enabled !== next) throw new Error(t.glossaryUnavailable);
                    setMessage(next ? t.glossaryCustomOn : t.glossaryCustomOff);
                });
            };
            var save = function () {
                var entries;
                try { entries = parseGlossaryText(text); }
                catch (error) {
                    setMessage(error.code === "GLOSSARY_LIMIT" ? t.glossaryLimit : t.glossaryInvalid.replace("{n}", String(error.line || 1)));
                    return;
                }
                var savedLang = s.lang, savedText = text;
                var languages = {}; languages[savedLang] = entries;
                submit({ entries: languages }, function (value) {
                    if (serializeGlossary(value.glossary.entries && value.glossary.entries[savedLang]) !== serializeGlossary(entries)) throw new Error(t.glossaryUnavailable);
                    setDrafts(function (current) { var next = Object.assign({}, current); if (next[savedLang] === savedText) delete next[savedLang]; return next; });
                    setMessage(t.glossarySaved);
                });
            };
            return createElement("div", { className: "xl-glossary" },
                createElement("div", { className: "xl-glossary-preset" },
                    createElement("strong", null, t.glossaryBuiltinTitle),
                    createElement("label", null,
                        createElement("input", { type: "checkbox", checked: builtinActive, onChange: toggleBuiltin, disabled: busy || !presetEntries }),
                        createElement("span", null, t.glossaryBuiltinEnabled)),
                    createElement("div", { className: "xl-note", style: { margin: "6px 0 10px" } }, t.glossaryBuiltinHint),
                    presetEntries ? createElement("details", { style: { marginTop: "10px" } },
                        createElement("summary", { className: "xl-note", style: { cursor: "pointer" } }, t.glossaryBuiltinPreview.replace("{n}", String(presetEntries.length))),
                        createElement("pre", { className: "xl-note", style: { maxHeight: "180px", overflow: "auto", whiteSpace: "pre-wrap", overflowWrap: "anywhere", margin: "8px 0" } }, serializeGlossary(presetEntries))) : null),
                createElement("div", { className: "xl-glossary-custom" },
                createElement("strong", null, t.glossaryCustom + " · " + (language ? language[1] : s.lang)),
                createElement("label", { style: { display: "flex", gap: "8px", alignItems: "center", marginBottom: "10px" } },
                    createElement("input", { type: "checkbox", checked: enabled, disabled: busy || !cfg,
                        onChange: toggleCustom }),
                    createElement("span", null, t.glossaryEnabled)),
                createElement("div", { className: "xl-note", style: { marginBottom: "10px" } }, t.glossaryHint),
                createElement("label", { className: "xl-glossary-editor" },
                    createElement("textarea", { className: "xl-cfg", rows: 5, maxLength: 65536, spellCheck: false,
                        style: { display: "block", margin: "6px 0 10px", resize: "vertical" },
                        "aria-label": t.glossaryTitle + " · " + (language ? language[1] : s.lang),
                        placeholder: t.glossaryPlaceholder, value: text, disabled: busy || !cfg,
                        onChange: function (event) { var value = event.target.value, lang = s.lang; setDrafts(function (current) { var next = Object.assign({}, current); next[lang] = value; return next; }); setMessage(""); } })),
                hasPending ? createElement("div", { className: "xl-unsaved", role: "status" }, dirty ? t.glossaryUnsaved : t.glossaryOtherUnsaved.replace("{n}", String(pendingLanguages.length))) : null,
                createElement("button", { className: "xl-btn" + (dirty ? " xl-save-pending" : ""), type: "button", onClick: save, disabled: busy || !cfg || !dirty }, busy ? t.glossarySaving : t.glossarySave)),
                message ? createElement("div", { className: "xl-note xl-glossary-message", role: "status", style: { marginTop: "8px" } }, message) : null);
        }

		function SettingsPanel(props) {
			var s = useStore();
			var t = UI_TEXT[s.lang] || UI_TEXT.en;
			// The version comes from the installed package (host route) instead of a
			// constant somebody has to remember to bump.
			var aboutPair = useState(null);
			var about = aboutPair[0], setAbout = aboutPair[1];
			useEffect(function () {
				var alive = true;
				fetch("/_xlate/version").then(function (r) { return r.json(); })
					.then(function (j) { if (alive && j && j.ok) setAbout(j); })
					.catch(function () {});
				return function () { alive = false; };
			}, []);
            var notice = createElement("div", { className: s.officialEnabled || s.contextError ? "xl-warn" : "xl-note", role: s.officialEnabled || s.contextError ? "alert" : undefined },
                s.officialEnabled ? t.conflictMessage : s.contextError ? t.contextUnavailable : t.exclusiveNote);
			var pin = createElement("label", { className: "xl-pin" },
				createElement("input", { type: "checkbox", checked: s.sidebar, onChange: function (e) { store.set({ sidebar: e.target.checked }); } }),
				createElement("span", null, t.sidebarToggle));
			var controls = createElement("div", { className: "xl-preferences" },
				createElement("label", null,
					createElement("span", null, t.targetLang),
					createElement("select", {
						className: "xl-sel", value: s.lang,
						onChange: function (e) { store.set({ lang: e.target.value }); }
					}, LANGS.map(function (l) {
						return createElement("option", { key: l[0], value: l[0] }, l[1]);
					}))),
				createElement("label", null,
					createElement("span", null, t.mode),
					createElement("select", {
						className: "xl-sel", value: s.mode || "lazy",
						onChange: function (e) { store.set({ mode: e.target.value }); }
					},
						createElement("option", { value: "eager" }, t.modeEager),
						createElement("option", { value: "lazy" }, t.modeLazy),
						createElement("option", { value: "expand" }, t.modeExpand))),
				createElement("label", null,
					createElement("input", { type: "checkbox", checked: s.think, onChange: function (e) { store.set({ think: e.target.checked }); } }),
					createElement("span", null, t.think)),
				createElement("label", null,
					createElement("input", { type: "checkbox", checked: s.todo, onChange: function (e) { store.set({ todo: e.target.checked }); } }),
					createElement("span", null, t.todo)),
				createElement("label", null,
					createElement("input", { type: "checkbox", checked: s.ans, onChange: function (e) { store.set({ ans: e.target.checked }); } }),
					createElement("span", null, t.ans)),
				createElement("label", null,
					createElement("input", { type: "checkbox", checked: s.review, onChange: function (e) { store.set({ review: e.target.checked }); } }),
					createElement("span", null, t.review)));
			var aboutRow = createElement("div", { className: "xl-about" },
					createElement("span", null, ((about && about.name) || PLUGIN_NAME) + " v" + ((about && about.version) || PLUGIN_VERSION)),
					createElement("a", {
						className: "xl-btn", style: { textDecoration: "none" },
						href: (about && about.repo) || PLUGIN_REPO,
						target: "_blank", rel: "noreferrer"
					}, t.starCta + " ★"));
			if (props && props.page) return createElement("div", { className: "xl-panel xl-dashboard" },
				createElement(DashboardCard, { title: t.pageOptions, kind: "options" }, notice, controls, pin),
				createElement(DashboardCard, { title: t.pageServices, kind: "services" }, createElement(ProviderSection, null)),
				createElement(DashboardCard, { title: t.glossaryTitle, kind: "glossary" }, createElement(GlossarySection, null)),
				createElement(DashboardCard, { title: t.pageActivity, kind: "status" }, createElement(StatusBlock, { page: true })),
				aboutRow);
			return createElement("div", { className: "xl-panel xl-dashboard xl-dialog" },
				createElement(DashboardCard, { title: t.pageOptions, kind: "options" }, notice, controls, pin),
				createElement(DashboardCard, { title: t.pageServices, kind: "services" }, createElement(ProviderSection, null)),
				createElement(DashboardCard, { title: t.glossaryTitle, kind: "glossary" }, createElement(GlossarySection, null)),
				createElement(DashboardCard, { title: t.pageActivity, kind: "status" }, createElement(StatusBlock, null)),
				aboutRow);
		}

		function DashboardCard(props) {
			var icon = props.kind === "options" ? createElement(TranslationSidebarIcon, null)
				: createElement("svg", { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
					createElement("path", { d: props.kind === "status" ? "M1 8h3l2-5 4 10 2-5h3" : "M6 3h8M6 8h8M6 13h8M2 3h.5M2 8h.5M2 13h.5" }));
			return createElement("section", { className: "xl-settings-card xl-" + props.kind + "-card" },
				createElement("div", { className: "xl-card-head" },
					createElement("span", { className: "xl-card-icon", "aria-hidden": true }, icon),
					createElement("h2", { className: "xl-card-title" }, props.title)), props.children);
		}

		/** Render the existing translation controls as a global sidebar page. */
		function TranslationPage() {
			var s = useStore();
			var t = UI_TEXT[s.lang] || UI_TEXT.en;
			return createElement("section", { className: "xl-page" },
				createElement("div", { className: "xl-page-content" },
					createElement("header", { className: "xl-page-heading" },
						createElement("div", { className: "xl-page-mark", "aria-hidden": true }, createElement(TranslationSidebarIcon, null)),
						createElement("div", null,
							createElement("h1", { className: "xl-page-title" }, t.sectionTitle),
							createElement("p", { className: "xl-page-subtitle" }, t.pageSubtitle))),
					createElement(SettingsPanel, { page: true })));
		}
		function TranslationSidebarIcon() {
			return IconThink ? createElement(IconThink, { size: 16 })
				: createElement("svg", { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4, "aria-hidden": true },
					createElement("path", { d: "M2 3h8M6 1v2M9 3c-.7 4-3 6-7 8m1-6c1 2 3 4 6 5m0 4 3-7 3 7m-5-2h4" }));
		}

		// ------------------------------------------------------------------
		// plugin export
		// ------------------------------------------------------------------
		var inject = ["slots"];
		/**
		 * Register the display-layer translators into the conversation view.
		 * @param ctx - client cordis context.
		 */
		function apply(ctx) {
			diag.applied = true;
			diag.lang = store.lang;
			var recordSlot = function (name, fn) {
				try {
					var d = fn();
					diag.slots[name] = "ok";
					return d;
				} catch (e) {
					diag.slots[name] = "ERR: " + (e && e.message ? e.message : e);
					throw e;
				}
			};
            function mountTranslationViews() {
                var disposers = [];
                function trackSlot(name, mount) { var dispose = recordSlot(name, mount); if (typeof dispose === "function") disposers.push(dispose); }
			trackSlot("conversation", function () {
				return ctx.slots.inject("conversation.chat.node", function () {
					try {
						var d = ctx.slots.register(
							// priority -1: the official ui-conversation AssistantNodeView
							// registers the same key at priority 0, and keyed slots throw on
							// same-key + same-priority duplicates (lowest priority renders).
							// Without this the official renderer wins and the thinking chain
							// shows untranslated (2026-08-24).
							{ name: "conversation.chat.node", key: "assistant-step", locale: "chat", priority: -1,
								// Replacing the built-in renderer also replaces its per-session
								// injector. Leave legacy props alone on older hosts.
								inject: function (sessionId) {
									if (typeof ctx.get !== "function" || !ctx.get("chatFileMentions")) return {};
									return { fileMentions: function (owner, trigger) {
										var service = ctx.get("chatFileMentions");
										if (service && typeof service.forClosing === "function") {
											return service.forClosing(owner, sessionId, trigger);
										}
									} };
								} },
							function (props) {
								return createElement(AssistantViewSafe, props);
							});
						diag.slots.conversation = "registered";
						return d;
					} catch (e) {
						diag.slots.conversation = "REG-ERR: " + (e && e.message ? e.message : e);
						throw e;
					}
				});
			});
			trackSlot("todo", function () {
				return ctx.slots.inject("tool.call.toolview", function () {
					return ctx.slots.register(
						// Shadow the official todo-toolview at priority 0 without
						// triggering a same-key + same-priority collision (issue #4).
						{ name: "tool.call.toolview", key: "todo_write", locale: "conversation", priority: -1 },
						function (props) {
							return createElement(XBoundary, null, createElement(XTodoRow, props));
						});
				});
			});
			// Shadow the official plan strip (TodoDock) so the todo list above
			// the composer is translated too. Same id 'todo' at a lower priority
			// replaces the shipped entry; empty list renders nothing, matching
			// the official panel's self-hiding behaviour.
			trackSlot("todoDock", function () {
				return ctx.slots.inject("conversation.input.dock", function () {
					return ctx.slots.register(
						{ name: "conversation.input.dock", id: "todo", order: 0, locale: "conversation", priority: -1 },
						function (props) {
							return createElement(XBoundary, null, createElement(XDockTodo, props));
						});
				});
			});

                trackSlot("approvalReview", installApprovalReviewTranslation);
                return function () { disposers.reverse().forEach(function (dispose) { dispose(); }); };
            }
            var watchContext = function () {
                var disposed = false, disposeViews = null;
                var sync = function () {
                    var allowed = store.contextKnown && !store.officialEnabled;
                    if (allowed && !disposeViews) disposeViews = mountTranslationViews();
                    if (!allowed && disposeViews) { disposeViews(); disposeViews = null; }
                };
                var refresh = function () {
                    return Promise.resolve().then(refreshTranslationContext).catch(function () {
                        if (!disposed) store.set({ contextKnown: false, contextError: true });
                    });
                };
                var unsubscribe = store.subscribe(sync);
                sync();
                refresh();
                var timer = setInterval(refresh, 5000);
                if (timer && typeof timer.unref === "function") timer.unref();
                return function () { disposed = true; clearInterval(timer); unsubscribe(); if (disposeViews) disposeViews(); };
            };
            if (typeof ctx.effect === "function") ctx.effect(watchContext, "think-translate: exclusive translation lifecycle");
            else watchContext();
			// Settings section: the label is registrant-localized — the shell
			// renders whatever label string the registration carried. Must go
			// through slots.inject (declaration-aware: register() directly
			// throws while the slot is not yet declared, which killed apply —
			// 2026-08-24). To refresh the label on language change we dispose
			// the injection and re-inject with the new language's title.
			var sectionInject = null;
			var lastSectionLang = null;
			var reRegisterSection = function () {
				if (store.lang === lastSectionLang) return;
				lastSectionLang = store.lang;
				if (sectionInject) { sectionInject(); sectionInject = null; }
				var st = UI_TEXT[store.lang] || UI_TEXT.en;
				sectionInject = ctx.slots.inject("settings.section", function () {
					return ctx.slots.register({ name: "settings.section", id: "dsh-think-translate", order: 50, label: st.sectionTitle }, SettingsPanel);
				});
			};
			recordSlot("settings", reRegisterSection);
			store.subscribe(reRegisterSection);

			recordSlot("translationPage", function () {
				return ctx.slots.inject("main", function () {
					return ctx.slots.register({ name: "main", key: "dsh-think-translate" }, TranslationPage);
				});
			});
			recordSlot("sidebar", function () {
				var mount = function () {
					var dispose = null, language = null, enabled = null, conflict = null;
					var refresh = function () {
						if (language === store.lang && enabled === store.sidebar && conflict === store.officialEnabled) return;
						language = store.lang;
						enabled = store.sidebar;
                        conflict = store.officialEnabled;
						if (dispose) { dispose(); dispose = null; }
						if (!enabled) return;
						var copy = UI_TEXT[language] || UI_TEXT.en;
                        var title = copy.sectionTitle + (conflict ? " · " + copy.conflictTitle : "");
						dispose = ctx.slots.inject("sidebar.panellist", function () {
							return ctx.slots.register({ name: "sidebar.panellist", id: "dsh-think-translate", order: 6, label: function () { return title; } }, TranslationSidebarIcon);
						});
					};
					var unsubscribe = store.subscribe(refresh);
					refresh();
					return function () { unsubscribe(); if (dispose) dispose(); };
				};
				return typeof ctx.effect === "function" ? ctx.effect(mount, "think-translate: sidebar entry") : mount();
			});

			// The nav glyph seat is dispatched by section id and carries no text, so
			// it is registered once instead of following the language changes above.
			// Absent seat (older DSH) or absent primitives: nothing happens and the
			// shell renders its own glyph.
			recordSlot("settingsIcon", function () {
				return ctx.slots.inject("settings.section.icon", function () {
					if (!IconThink) return undefined;
					return ctx.slots.register(
						{ name: "settings.section.icon", key: "dsh-think-translate" },
						function () { return createElement(IconThink, { size: 16 }); });
				});
			});

			// Fallback for platforms without that seat (every released DSH today):
			// decorate the row once it is on screen. The observer only reacts to
			// mutations that touch (<nav>) content or add a nav, so the steady-state
			// cost while messages stream is a few cheap record checks, and the scan
			// itself is debounced.
			recordSlot("settingsGlyph", function () {
				// documentElement rather than body: the bundle is loaded "immediately",
				// so <body> may not exist yet, while the root element always does.
				if (typeof document === "undefined" || !document.documentElement ||
					typeof MutationObserver !== "function") return undefined;
				var pending = null;
				var schedule = function () {
					if (pending !== null) return;
					pending = setTimeout(function () { pending = null; decorateSettingsGlyph(); }, 150);
				};
				var touchesNav = function (records) {
					for (var i = 0; i < records.length; i++) {
						var r = records[i];
						if (r.target && r.target.closest && r.target.closest("nav")) return true;
						var added = r.addedNodes || [];
						for (var k = 0; k < added.length; k++) {
							var n = added[k];
							if (n && n.nodeType === 1 && (n.tagName === "NAV" || (n.querySelector && n.querySelector("nav")))) return true;
						}
					}
					return false;
				};
				var observer = new MutationObserver(function (records) { if (touchesNav(records)) schedule(); });
				observer.observe(document.documentElement, { childList: true, subtree: true });
				schedule();
				var dispose = function () {
					if (pending !== null) clearTimeout(pending);
					observer.disconnect();
					undecorateSettingsGlyph();
				};
				// recordSlot's return value is dropped, so hand the cleanup to Cordis
				// as well: that is what runs when the plugin is disposed. Best effort —
				// a runtime without ctx.effect must not break apply().
				try { if (typeof ctx.effect === "function") ctx.effect(function () { return dispose; }); } catch (e) {}
				return dispose;
			});


		}

		exports.inject = inject;
		exports.apply = apply;
		return module.exports;
	}
});
