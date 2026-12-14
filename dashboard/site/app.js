/* tosem-fuel-flutter-sca dashboard */
(function () {
  const { h, fmt, card, tiles, barChart, stackedBar, table, chips, select, segmented, subtabs, markdown, plainToMarkdown, docList, mean, clear, icon, yesNo } = Kit;

  const TYPES = [["usability", "Usability"], ["accessibility", "Accessibility"]];
  const sum = (arr) => arr.reduce((a, b) => a + (b || 0), 0);
  const tot = (apps, type, k) => sum(apps.map((a) => (a.summary ? a.summary[type][k] : 0)));
  const vote = (v) => yesNo(v, ["Agreed", "Disagreed"]);
  const titled = (ic, text, ...rest) => h("section", { class: "card" }, h("h3", { class: "card-title" }, icon(ic), text), ...rest);
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  function grid2(el, cls = "cols-2") { const g = h("div", { class: "grid " + cls }); el.appendChild(g); return () => { const c = card(null); g.appendChild(c); return c; }; }

  /* ---------------- Overview ---------------- */
  function overview(el, { study, prompts }) {
    const apps = study.apps, P = study.participants;
    const uI = tot(apps, "usability", "issues"), uV = tot(apps, "usability", "valid");
    const aI = tot(apps, "accessibility", "issues"), aV = tot(apps, "accessibility", "valid");
    tiles(el, [
      { icon: "phone", label: "Flutter screens reviewed", value: apps.length, note: "from 15 open-source apps" },
      { icon: "users", label: "Developer participants", value: P.length, note: `${fmt(mean(P.map((p) => p.experience)), 1)} yrs mean experience` },
      { icon: "usability", label: "Usability issues confirmed", value: uV, note: `of ${uI} (${Math.round((uV / uI) * 100)}%)` },
      { icon: "a11y", label: "Accessibility issues confirmed", value: aV, note: `of ${aI} (${Math.round((aV / aI) * 100)}%)` },
      { icon: "wrench", label: "Mean fix rating", value: fmt(mean(apps.flatMap((a) => (a.summary ? [a.summary.usability.fix, a.summary.accessibility.fix] : []))), 2), note: "of 2" },
    ]);
    const grid = h("div", { class: "grid side" });
    el.appendChild(grid);
    const charts = h("div", { class: "stack" }), right = h("div", { class: "stack" });
    grid.append(charts, right);
    right.appendChild(titled("info", "README", markdown(plainToMarkdown(prompts.readme))));
    const catGrid = h("div", { class: "grid cols-2" });
    right.appendChild(catGrid);
    const add = () => { const c = card(null); charts.appendChild(c); return c; };
    const addR = () => { const c = card(null); catGrid.appendChild(c); return c; };
    stackedBar(add(), {
      title: "GPT-4o reports confirmed by developers", subtitle: "Usability and accessibility issues per screen; confirmed by majority vote of 3 developers.",
      categories: apps.map((a) => a.name), normalize: false, format: (v) => fmt(v),
      series: [{ name: "Confirmed", color: "var(--s1)", values: apps.map((a) => a.summary.usability.valid + a.summary.accessibility.valid) },
        { name: "Not confirmed", color: "var(--d-mid)", ink: "var(--on-soft)", values: apps.map((a) => a.summary.usability.issues - a.summary.usability.valid + a.summary.accessibility.issues - a.summary.accessibility.valid) }],
    });
    const cu = study.classes.usability.totals, ca = study.classes.accessibility.totals;
    barChart(addR(), { title: "Confirmed usability issues by category", categories: Object.keys(cu), series: [{ name: "Issues", values: Object.values(cu) }] });
    barChart(addR(), { title: "Confirmed accessibility issues by category", categories: Object.keys(ca), series: [{ name: "Issues", values: Object.values(ca), color: "var(--s2)" }] });
  }

  /* ---------------- Validation ---------------- */
  function validation(el, { study }) {
    const apps = study.apps;
    const state = { type: "usability" };
    el.appendChild(h("div", { class: "controls" }, segmented("Issue type", TYPES, state.type, (v) => { state.type = v; draw(); })));
    const host = h("div");
    el.appendChild(host);
    function draw() {
      clear(host);
      const t = state.type, label = t === "usability" ? "usability" : "accessibility";
      subtabs(host, [{ id: "charts", label: "Charts", icon: "bars", render(p) { charts(p, t, label); } }, { id: "table", label: "Per-screen summary", icon: "table", count: apps.length, render(p) { perScreen(p, t); } }], { key: "validation" });
    }
    function charts(host, t, label) {
      const add = grid2(host);
      stackedBar(add(), {
        title: `GPT-4o ${label} issues per screen`, subtitle: "Confirmed vs not confirmed by the 3 reviewing developers.", categories: apps.map((a) => a.name), normalize: false, format: (v) => fmt(v),
        series: [{ name: "Confirmed", values: apps.map((a) => a.summary[t].valid) }, { name: "Not confirmed", color: "var(--d-mid)", ink: "var(--on-soft)", values: apps.map((a) => a.summary[t].issues - a.summary[t].valid) }],
      });
      barChart(add(), { title: "Mean rating of GPT-4o's fixes", subtitle: `Confirmed ${label} issues; 0 = wrong, 1 = partly right, 2 = correct.`, categories: apps.map((a) => a.name), series: [{ name: "Fix rating", values: apps.map((a) => a.summary[t].fix) }], max: 2, format: (v) => fmt(v, 2), refLines: [{ label: "Mean", value: mean(apps.map((a) => a.summary[t].fix)) }] });
      stackedBar(add(), {
        title: "What the developers found on their own", subtitle: `${label[0].toUpperCase() + label.slice(1)} issues developers reported that GPT-4o also found (overlap) or missed (developer-only).`,
        categories: apps.map((a) => a.name), normalize: false, format: (v) => fmt(v),
        series: [{ name: "Also found by GPT-4o", values: apps.map((a) => a.summary[t].overlap) }, { name: "Developer-only", color: "var(--s2)", values: apps.map((a) => a.summary[t].devUnique) }],
      });
      const c = add();
      c.appendChild(h("h3", { class: "card-title" }, icon("list"), "Totals"));
      const T = (k) => tot(apps, t, k);
      c.appendChild(h("dl", { class: "kv" },
        [["GPT-4o issues reported", T("issues")], ["Confirmed by developers", `${T("valid")} (${Math.round((T("valid") / T("issues")) * 100)}%)`], ["Developer issues also found by GPT-4o", T("overlap")], ["Developer-only issues", T("devUnique")], ["Mean fix rating", fmt(mean(apps.map((a) => a.summary[t].fix)), 2)]]
          .map(([k, v]) => [h("dt", { text: k }), h("dd", { text: String(v) })])));
    }
    function perScreen(host, t) {
      const c2 = card(null); host.appendChild(c2);
      table(c2, {
        caption: "Per-screen validation", search: false, pageSize: 20,
        columns: [{ key: "name", label: "App", render: (r) => h("a", { href: `#screens/${slug(r.name)}` }, r.name), text: (r) => r.name }, { key: "screen", label: "Screen file" }, { key: "loc", label: "LOC", num: true },
          { key: "issues", label: "Issues", num: true }, { key: "valid", label: "Confirmed", num: true }, { key: "fix", label: "Fix rating", num: true, format: (v) => fmt(v, 2) }, { key: "overlap", label: "Overlap", num: true }, { key: "devUnique", label: "Developer-only", num: true }],
        rows: apps.map((a) => Object.assign({ name: a.name, screen: a.screen, loc: a.loc }, a.summary[t])),
      });
    }
    draw();
  }

  /* ---------------- Categories ---------------- */
  function categories(el, { study }) {
    subtabs(el, TYPES.map(([t, label]) => ({ id: t, label: `${label} issues`, icon: t === "usability" ? "usability" : "a11y", count: study.classes[t].issues.length, render(p) {
      const cl = study.classes[t];
      const g = h("div", { class: "grid side" });
      p.appendChild(g);
      const c1 = card(null); g.appendChild(c1);
      barChart(c1, { title: `${label} categories`, subtitle: "Confirmed GPT-4o issues in each category (totals from the classification sheet).", categories: Object.keys(cl.totals), series: [{ name: "Issues", values: Object.values(cl.totals), color: t === "usability" ? "var(--s1)" : "var(--s2)" }] });
      const c2 = card(null); g.appendChild(c2);
      table(c2, {
        caption: `${label} issue classification`, pageSize: 10,
        columns: [{ key: "issue", label: "Issue (as reported by GPT-4o)", wrap: true }, { key: "categories", label: "Category", render: (r) => chips(r.categories), text: (r) => r.categories.join(" "), sortValue: (r) => r.categories[0] || "" }],
        rows: cl.issues.map((i) => Object.assign({ cat0: i.categories[0] || "" }, i)), filters: [{ key: "cat0", label: "Category", options: cl.categories }],
      });
    } })), { key: "categories" });
  }

  /* ---------------- Screen explorer ---------------- */
  async function screens(el, { screens: list }) {
    const fromHash = (location.hash.split("/")[1] || "").toLowerCase();
    const state = { slug: list.some((s) => s.slug === fromHash) ? fromHash : list[0].slug };
    el.appendChild(h("div", { class: "controls" }, select("Screen", list.map((s) => [s.slug, `${s.name}: ${s.screen}`]), state.slug, (v) => { state.slug = v; history.replaceState(null, "", `#screens/${v}`); draw(); })));
    const host = h("div", { class: "stack" });
    el.appendChild(host);
    async function draw() {
      clear(host);
      host.appendChild(h("p", { class: "loading", text: "Loading screen…" }));
      const a = await fetch(`data/screen-${state.slug}.json`).then((r) => r.json());
      clear(host);
      tiles(host, [{ icon: "tag", label: "Category", value: a.category }, { icon: "star", label: "GitHub stars", value: a.stars || "–" }, { icon: "download", label: "Play Store downloads", value: (a.downloads || "–").trim() }, { icon: "code", label: "Lines of code", value: a.loc }, { icon: "users", label: "Reviewers", value: (a.participants || []).join(", ") }]);
      const P = a.participants || [];
      const tabs = [
        { id: "issues", label: "Issues & votes", icon: "check", count: (a.issues || []).length, render(p) {
          const c = card(null, h("p", { class: "muted small" }, icon("check", { class: "yn yes" }), " the developer agreed it is a real issue · ", icon("cross", { class: "yn no" }), " disagreed. Confirmed = majority of the 3 votes. Fix ratings: 0 wrong, 1 partly right, 2 correct."));
          p.appendChild(c);
          table(c, {
            caption: "GPT-4o issues", search: false, pageSize: 30,
            columns: [{ key: "issue", label: "Issue", wrap: true }, { key: "type", label: "Type" }].concat(
              P.map((pp, i) => ({ key: "v" + i, label: pp, center: true, sortable: false, render: (r) => vote(r.votes[i]) })),
              [{ key: "valid", label: "Confirmed", center: true, render: (r) => yesNo(!!r.valid), sortValue: (r) => (r.valid ? 1 : 0) },
                { key: "fixText", label: "Fix ratings", sortable: false }, { key: "fixMean", label: "Mean fix", num: true, format: (v) => (v == null ? "–" : fmt(v, 2)) }]),
            rows: (a.issues || []).map((r) => Object.assign({}, r, { fixText: r.fix ? r.fix.map((x) => (x == null ? "–" : x)).join(" · ") : "–" })),
          });
          if (a.policies && a.policies.length) {
            const pc = titled("policy", "Policy violations flagged by GPT-4o", h("p", { class: "muted small", text: "Whether each reviewing developer agreed with the flagged store-policy or guideline violation." }));
            p.appendChild(pc);
            table(pc, { caption: "Policy votes", search: false, columns: [{ key: "policy", label: "Policy / guideline", wrap: true }].concat(P.map((pp) => ({ key: pp, label: pp, center: true, render: (r) => vote(r.votes[pp]) }))), rows: a.policies });
          }
        } },
        { id: "devs", label: "Developer findings", icon: "users", render(p) {
          const g = h("div", { class: "grid cols-3" });
          p.appendChild(g);
          for (const pp of P) {
            const items = (a.devIssues || {})[pp] || [];
            const box = titled("user", pp);
            for (const [t, label] of TYPES) {
              const list2 = items.filter((x) => x.type === t);
              box.append(h("h4", { class: "small muted", text: label }), list2.length ? h("ul", { style: { marginTop: 0 } }, list2.map((x) => h("li", { text: x.issue }))) : h("p", { class: "empty small", text: "None listed" }));
            }
            g.appendChild(box);
          }
        } },
        { id: "gpt", label: "GPT-4o output", icon: "summary", render(p) {
          const g2 = h("div", { class: "grid split" });
          p.appendChild(g2);
          const gpt = titled("summary", "GPT-4o review output");
          (a.gpt || []).forEach((b) => gpt.appendChild(b.k === "section" ? h("h4", { text: b.t, style: { marginTop: "14px" } }) : b.k === "issue" ? h("p", { style: { fontWeight: 650, margin: "10px 0 2px" }, text: b.t }) : h("p", { class: "small", style: { margin: "0 0 4px" }, text: b.t })));
          g2.appendChild(gpt);
          const right = h("div", { class: "stack" });
          g2.appendChild(right);
          if (a.meta) right.appendChild(titled("clipboard", "Screen notes", h("pre", { class: "code text", text: a.meta })));
          if (a.structuredPrompt) right.appendChild(titled("prompt", "Structured prompt (screen-specific part)", h("pre", { class: "code text", text: a.structuredPrompt })));
        } },
      ];
      if (a.screenshots && a.screenshots.length) tabs.push({ id: "shots", label: "Screenshots", icon: "image", count: a.screenshots.length, render(p) {
        p.appendChild(card(null, h("div", { class: "gallery" }, a.screenshots.map((src, i) =>
          h("a", { href: src, target: "_blank", rel: "noopener" }, h("img", { src, alt: `${a.name} screenshot ${i + 1}`, loading: "lazy" }))))));
      } });
      if (a.code) tabs.push({ id: "code", label: "Source code", icon: "code", count: a.code.text.split("\n").length, render(p) {
        p.appendChild(titled("code", a.code.name, h("pre", { class: "code", style: { maxHeight: "70vh" }, text: a.code.text })));
      } });
      subtabs(host, tabs, { key: "screen" });
    }
    await draw();
  }

  /* ---------------- Structured prompt ---------------- */
  function structured(el, { study, prompts }) {
    const S = study.structured;
    subtabs(el, [
      { id: "charts", label: "Charts", icon: "bars", render(p) {
        const add = grid2(p);
        for (const [t, label] of TYPES) {
          stackedBar(add(), {
            title: `${label} issues with the structured prompt`, subtitle: "Issues the structured prompt reported that overlap with the original review vs new (unique) ones.", categories: S.map((s) => s.app), normalize: false, format: (v) => fmt(v),
            series: [{ name: "Overlap", values: S.map((s) => s[t].overlap) }, { name: "Unique", color: "var(--s2)", values: S.map((s) => s[t].unique) }],
          });
        }
      } },
      { id: "table", label: "Results per screen", icon: "table", count: S.length, render(p) {
        const c = card(null); p.appendChild(c);
        table(c, {
          caption: "Structured prompting results", search: false, pageSize: 20,
          columns: [{ key: "app", label: "App" }, { key: "screen", label: "Screen" }, { key: "uo", label: "Usability overlap", num: true }, { key: "uu", label: "Usability unique", num: true }, { key: "ut", label: "Usability total", num: true }, { key: "ao", label: "Access. overlap", num: true }, { key: "au", label: "Access. unique", num: true }, { key: "at", label: "Access. total", num: true }],
          rows: S.map((s) => ({ app: s.app, screen: s.screen, uo: s.usability.overlap, uu: s.usability.unique, ut: s.usability.total, ao: s.accessibility.overlap, au: s.accessibility.unique, at: s.accessibility.total })),
        });
      } },
      { id: "prompt", label: "The structured prompt", icon: "prompt", render(p) {
        p.appendChild(card(null, h("pre", { class: "code text", style: { maxHeight: "none" }, text: prompts.structured })));
      } },
    ], { key: "structured" });
  }

  /* ---------------- Participants ---------------- */
  function participants(el, { study }) {
    const P = study.participants;
    tiles(el, [
      { icon: "users", label: "Developers", value: P.length, note: `from ${new Set(P.map((p) => p.startup)).size} startups` },
      { icon: "user", label: "Mean age", value: fmt(mean(P.map((p) => p.age)), 1), note: `range ${Math.min(...P.map((p) => p.age))}–${Math.max(...P.map((p) => p.age))}` },
      { icon: "code", label: "Mean experience", value: `${fmt(mean(P.map((p) => p.experience)), 1)} yrs`, note: `range ${Math.min(...P.map((p) => p.experience))}–${Math.max(...P.map((p) => p.experience))}` },
      { icon: "clock", label: "Mean session length", value: `${fmt(mean(P.map((p) => p.minutes)), 0)} min`, note: `total ${fmt(P.reduce((a, p) => a + p.minutes, 0))} min` },
    ]);
    const add = grid2(el, "cols-3");
    barChart(add(), { title: "Years of Flutter / mobile experience", categories: P.map((p) => p.id), series: [{ name: "Years", values: P.map((p) => p.experience) }], categoryLabel: "Participant" });
    barChart(add(), { title: "Session completion time (minutes)", categories: P.map((p) => p.id), series: [{ name: "Minutes", values: P.map((p) => p.minutes), color: "var(--s3)" }], categoryLabel: "Participant", refLines: [{ label: "Mean", value: mean(P.map((p) => p.minutes)) }], format: (v) => fmt(v, 0) });
    const c = add();
    table(c, { caption: "Participants", search: false, pageSize: 20, columns: [{ key: "id", label: "ID" }, { key: "startup", label: "Startup" }, { key: "age", label: "Age", num: true }, { key: "experience", label: "Experience (yrs)", num: true }, { key: "minutes", label: "Completion (min)", num: true }], rows: P });
  }

  /* ---------------- Prompts & documents ---------------- */
  function documents(el, { prompts }) {
    subtabs(el, [
      { id: "prompts", label: "Prompts", icon: "prompt", render(p) {
        const g = h("div", { class: "grid cols-2" }); p.appendChild(g);
        g.appendChild(titled("prompt", "Structured review prompt", h("pre", { class: "code text", text: prompts.structured })));
        g.appendChild(titled("prompt", "Thematic analysis prompt (exit survey)", h("pre", { class: "code text", text: prompts.thematic })));
      } },
      { id: "docs", label: "Documents", icon: "docs", render(p) {
        p.appendChild(card(null, docList([["Exit survey (PDF)", "files/exit-survey.pdf"], ["Study background and motivation (PDF)", "files/study-background.pdf"], ["Procedure (PDF)", "files/procedure.pdf"], ["Consent form (PDF)", "files/consent-form.pdf"], ["Recruitment email (PDF)", "files/recruitment-email.pdf"], ["Complete supplementary data (.zip)", "files/supplement-data.zip"]])));
      } },
    ], { key: "documents" });
  }

  Kit.boot({
    title: "LLM review of Flutter code",
    sections: [
      { id: "overview", label: "Overview", icon: "home", data: ["study", "prompts"], render: overview },
      { id: "validation", label: "Validation", icon: "check", data: ["study"], render: validation },
      { id: "categories", label: "Issue categories", icon: "tag", data: ["study"], render: categories },
      { id: "screens", label: "Screen explorer", icon: "phone", data: ["screens"], render: screens },
      { id: "structured", label: "Structured prompt", icon: "prompt", data: ["study", "prompts"], render: structured },
      { id: "participants", label: "Participants", icon: "users", data: ["study"], render: participants },
      { id: "documents", label: "Prompts & documents", icon: "docs", data: ["prompts"], render: documents },
    ],
  });
})();
