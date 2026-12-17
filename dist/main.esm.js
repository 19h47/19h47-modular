// src/module.js
var e = class {
	constructor(e) {
		this.mAttr = "data-" + e.dataName, this.mCaptureEvents = ["mouseenter", "mouseleave"], this.el = e.el;
	}
	mInit(e) {
		this.modules = e, this.mCheckEventTarget = this.mCheckEventTarget.bind(this), this.events && Object.keys(this.events).forEach((e) => this.mAddEvent(e));
	}
	mUpdate(e) {
		this.modules = e;
	}
	mDestroy() {
		this.events && Object.keys(this.events).forEach((e) => this.mRemoveEvent(e));
	}
	mAddEvent(e) {
		let t = !!this.mCaptureEvents.includes(e);
		this.el.addEventListener(e, this.mCheckEventTarget, t);
	}
	mRemoveEvent(e) {
		let t = !!this.mCaptureEvents.includes(e);
		this.el.removeEventListener(e, this.mCheckEventTarget, t);
	}
	mCheckEventTarget(e) {
		let t = this.events[e.type];
		if (typeof t == "string") this[t](e);
		else {
			let n = "[" + this.mAttr + "]", r = e.target;
			if (this.mCaptureEvents.includes(e.type)) r.matches(n) && this.mCallEventMethod(e, t, r);
			else for (; r && r !== document && !(r.matches(n) && this.mCallEventMethod(e, t, r) != "undefined");) r = r.parentNode;
		}
	}
	mCallEventMethod(e, t, n) {
		let r = n.getAttribute(this.mAttr);
		if (t.hasOwnProperty(r)) {
			let i = t[r];
			e.hasOwnProperty("currentTarget") || Object.defineProperty(e, "currentTarget", { value: n }), e.hasOwnProperty("curTarget") || Object.defineProperty(e, "curTarget", { value: n }), this[i](e);
		}
	}
	$(e, t) {
		let n = [
			e.indexOf("."),
			e.indexOf("#"),
			e.indexOf("[")
		].filter((e) => e != -1), r = !1, i = e, a = "", o = this.el;
		return n.length && (r = Math.min(...n), i = e.slice(0, r), a = e.slice(r)), typeof t == "object" && (o = t), o.querySelectorAll("[" + this.mAttr + "=" + i + "]" + a);
	}
	parent(e, t) {
		let n = "[" + this.mAttr + "=" + e + "]", r = t.parentNode;
		for (; r && r !== document;) {
			if (r.matches(n)) return r;
			r = r.parentNode;
		}
	}
	getData(e, t) {
		return (t || this.el).getAttribute(this.mAttr + "-" + e);
	}
	setData(e, t, n) {
		return (n || this.el).setAttribute(this.mAttr + "-" + e, t);
	}
	call(e, t, n, r) {
		t && !n && (n = t, t = !1), this.modules[n] && (r ? this.modules[n][r] && this.modules[n][r][e](t) : Object.keys(this.modules[n]).forEach((r) => {
			this.modules[n][r][e](t);
		}));
	}
	on(e, t, n, r) {
		this.modules[t] && (r ? this.modules[t][r].el.addEventListener(e, (e) => n(e)) : Object.keys(this.modules[t]).forEach((r) => {
			this.modules[t][r].el.addEventListener(e, (e) => n(e));
		}));
	}
	init() {}
	destroy() {}
}, t = (e) => e.charAt(0).toUpperCase() + e.slice(1), n = (e) => e.reduce((e, n) => e + t(n)), r = async (e) => (await import(
	`@/scripts/modules/${e}`
	/* webpackChunkName: "module-[request]" */
)).default, i = (e) => {
	e.mDestroy(), e.destroy();
}, a = async (e, t) => {
	for (let n = 0; n < e.length; n += 1) await t(e[n], n, e);
}, o = class {
	constructor(e) {
		this.app, this.modules = e.modules || [], this.currentModules = {}, this.activeModules = {}, this.newModules = {}, this.moduleId = 0;
	}
	async init(e, t) {
		await this.collectModules(e, t), this.initModules(t);
	}
	async collectModules(e, i) {
		let o = [...(i || document).querySelectorAll("*")].filter((e) => [...e.attributes].some((e) => e.name.startsWith("data-module")));
		e && !this.app && (this.app = e), this.activeModules.app = { app: this.app }, await a(o, async (e) => {
			await a([...e.attributes], async ({ name: a, value: o }) => {
				if (a.startsWith("data-module")) {
					let s = a.split("-").splice(2), c = !1, l = t(n(s));
					if (this.modules[l]) c = !0;
					else {
						let e = await r(l);
						this.modules[l] = e, c = !0;
					}
					if (c) {
						let t = {
							el: e,
							name: l,
							dataName: s.join("-")
						}, n = new this.modules[l](t), r = o;
						r || (this.moduleId += 1, r = `m${this.moduleId}`, e.setAttribute(a, r)), this.addActiveModule(l, r, n);
						let c = `${l}-${r}`;
						i ? this.newModules[c] = n : this.currentModules[c] = n;
					}
				}
			});
		});
	}
	initModules(e) {
		Object.entries(this.currentModules).forEach(([t, n]) => {
			if (e) {
				let e = t.split("-"), r = e.shift(), i = e.pop();
				this.addActiveModule(r, i, n);
			} else this.initModule(n);
		});
	}
	initModule(e) {
		e.mInit(this.activeModules), e.init();
	}
	addActiveModule(e, t, n) {
		this.activeModules[e] ? Object.assign(this.activeModules[e], { [t]: n }) : this.activeModules[e] = { [t]: n };
	}
	async update(e) {
		await this.init(this.app, e), Object.entries(this.currentModules).forEach(([e, t]) => t.mUpdate(this.activeModules)), Object.entries(this.newModules).forEach(([e, t]) => this.initModule(t)), Object.assign(this.currentModules, this.newModules);
	}
	destroy(e) {
		e ? this.destroyScope(e) : this.destroyModules();
	}
	destroyScope(e) {
		e.querySelectorAll("*").forEach((e) => {
			Array.from(e.attributes).forEach((e) => {
				if (e.name.startsWith("data-module")) {
					let r = e.value, a = `${n(e.name.split("-").splice(2))}-${r}`, o = !1;
					this.currentModules[a] ? o = !0 : this.currentModules[t(a)] && (a = t(a), o = !0), o && (i(this.currentModules[a]), delete this.currentModules[a]);
				}
			});
		}), this.activeModules = {}, this.newModules = {};
	}
	destroyModules() {
		Object.entries(this.currentModules).forEach(([e, t]) => i(t)), this.currentModules = [];
	}
};
export { o as default, e as module };
