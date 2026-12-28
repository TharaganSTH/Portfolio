import assert from "node:assert/strict";
import { test } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";
import { transitionTiming, DEVELOPER_BOOT_STAGES } from "../src/data/modeTransition.js";
import projectArchitecture from "../src/data/projectArchitecture.js";
import { carbonLight, fieldDot, gridScrollOffset, pointerInfluence, FIELD_RADIUS, LIGHT_REACH } from "../src/data/pointerField.js";
import { createWaterField, disturbWater, oceanColor, stepWater, waterReflection } from "../src/data/waterField.js";

test("cursor field is local, directional and returns to its static grid", () => {
  const pointer = { x: 100, y: 100, strength: 1 };
  const near = fieldDot(120, 100, pointer);
  assert.ok(near.x > 120 && near.dx > 0 && near.dy === 0);
  assert.ok(Math.hypot(near.dx, near.dy) * 2 <= 2.7);
  const center = fieldDot(100, 100, pointer);
  assert.equal(center.x, 100);
  assert.ok(Math.abs(fieldDot(100.01, 100, pointer).x - center.x) < .03);
  assert.ok(near.influence > fieldDot(190, 100, pointer).influence);
  assert.equal(fieldDot(100 + FIELD_RADIUS, 100, pointer).influence, 0);
  assert.equal(fieldDot(120, 100, { ...pointer, strength: 0 }).influence, 0);
  assert.equal(pointerInfluence(0), 1);
  assert.equal(pointerInfluence(FIELD_RADIUS), 0);
});

test("grid phase follows document scroll and wraps without a seam", () => {
  assert.equal(gridScrollOffset(0), 0);
  assert.equal(gridScrollOffset(21), 21);
  assert.equal(gridScrollOffset(53), 21);
  assert.equal(gridScrollOffset(-1), 31);
});

test("a disturbance produces a spreading, damped water wake", () => {
  const field = createWaterField(64, 48);
  const at = (x, y) => y * field.width + x;
  disturbWater(field, 32, 24, 1, 2.5);
  assert.equal(field.current[at(38, 24)], 0);
  assert.ok(field.current[at(32, 24)] > 0);
  for (let i = 0; i < 16; i++) stepWater(field);
  assert.ok(Math.abs(field.current[at(38, 24)]) > .0001);
  assert.ok(field.current.every(Number.isFinite));
  const peak = Math.max(...field.current.map(Math.abs));
  for (let i = 0; i < 160; i++) stepWater(field);
  assert.ok(Math.max(...field.current.map(Math.abs)) < peak);
  const color = oceanColor(100, 200);
  assert.ok(color[0] < color[1] && color[1] < color[2]);
  assert.ok(Math.abs(waterReflection(field, at(32, 24))) <= 24);
});

test("carbon glare shares the viewport cursor and fades across card gaps", () => {
  const card = { left: 100, top: 100, width: 300, height: 200 };
  const inside = carbonLight(card, { x: 150, y: 130, strength: 1 });
  assert.deepEqual(inside, { x: 50, y: 30, strength: 1 });
  const outside = carbonLight(card, { x: 70, y: 150, strength: 1 });
  assert.ok(outside.x < 0 && outside.strength > 0 && outside.strength < 1);
  assert.equal(carbonLight(card, { x: 100 - LIGHT_REACH, y: 150, strength: 1 }).strength, 0);
  assert.equal(carbonLight(card, { x: 150, y: 130, strength: 0 }).strength, 0);
});

test("transition milestones are ordered and swap before the name is shown", () => {
  for (const target of ["developer", "professional"]) {
    for (const reduced of [false, true]) {
      const timing = transitionTiming(target, reduced);
      assert.ok(timing.swapAt > 0 && timing.swapAt < timing.duration);
      assert.ok(timing.stages.every((stage, index) => index === 0 || stage.at > timing.stages[index - 1].at));
      assert.ok(timing.stages.at(-1).at < timing.duration);
      assert.ok(timing.swapAt < timing.stages.find((stage) => stage.id === "identity").at);
    }
  }
  assert.deepEqual(DEVELOPER_BOOT_STAGES.map((stage) => stage.id), ["boot", "mount", "identity", "online"]);
  assert.equal(DEVELOPER_BOOT_STAGES.at(-1).progress, 100);
});

test("all six documented projects have a complete conceptual architecture", () => {
  assert.equal(Object.keys(projectArchitecture).length, 6);
  for (const architecture of Object.values(projectArchitecture)) {
    assert.ok(architecture.stages.length >= 3);
    assert.ok(architecture.stages.every((stage) => stage.title && stage.role && stage.description));
    assert.ok(architecture.input && architecture.processing && architecture.output && architecture.checks.length >= 3);
  }
});

test("developer-only views render without changing professional content", async (t) => {
  const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: "custom" });
  t.after(() => vite.close());
  async function render(name, props = {}) {
    const { default: Component } = await vite.ssrLoadModule("/src/components/" + name + ".jsx");
    return renderToStaticMarkup(React.createElement(Component, props));
  }

  await t.test("decorative cursor field does not intercept page interaction", async () => {
    const markup = await render("InteractiveBackground");
    assert.ok(markup.includes('class="developer-interactive-background"'));
    assert.ok(markup.includes('aria-hidden="true"'));
    assert.ok(markup.includes("<canvas"));
  });

  await t.test("professional ocean is a separate decorative canvas", async () => {
    const markup = await render("OceanBackground");
    assert.ok(markup.includes('class="professional-ocean-background"'));
    assert.ok(markup.includes('aria-hidden="true"'));
    assert.ok(!markup.includes("developer-interactive-background"));
  });

  await t.test("project reports", async () => {
    const developer = await render("Projects", { mode: "developer" });
    const professional = await render("Projects", { mode: "professional" });
    assert.equal((developer.match(/class="architecture-report"/g) || []).length, 6);
    assert.equal((developer.match(/Engineering checks to verify/g) || []).length, 6);
    assert.ok(!professional.includes("architecture-report"));
    assert.ok(professional.includes("Disease NER"));
    assert.ok(professional.includes("Dual-Mode Developer Portfolio"));
    const publicUrls = [
      "https://github.com/TharaganSTH/SynonymNERmodel",
      "https://github.com/TharaganSTH/ExtensionFE",
      "https://github.com/TharaganSTH/Portfolio",
    ].sort();
    for (const markup of [professional, developer]) {
      const industryCards = markup.split('<div class="project"').filter((card) =>
        card.includes("Acumen Intelligence — Internal Application")
      );
      assert.equal(industryCards.length, 2);
      assert.ok(industryCards.some((card) => card.includes("Client Review &amp; Feedback Portal")));
      assert.ok(industryCards.some((card) => card.includes("Customer Relationship Management Application")));
      for (const card of industryCards) {
        assert.ok(card.includes("Project overview"));
        assert.ok(!card.includes('class="architecture-report"'));
        assert.ok(!card.includes('class="project-actions"'));
        assert.ok(!card.includes("href="));
      }

      const repositoryLinks = [...markup.matchAll(/href="(https:\/\/github\.com\/[^"]+)"/g)].map((match) => match[1]).sort();
      assert.deepEqual(repositoryLinks, publicUrls);
    }
  });

  await t.test("career log", async () => {
    const developer = await render("Experience", { mode: "developer" });
    const professional = await render("Experience", { mode: "professional" });
    assert.equal((developer.match(/class="system-log-entry"/g) || []).length, 3);
    assert.equal((developer.match(/class="log-channel"/g) || []).length, 13);
    assert.ok(developer.indexOf("AccuTech") < developer.indexOf("Rockland"));
    assert.ok(professional.includes("timeline-list") && !professional.includes("system-log"));
  });

  await t.test("mode-specific footer and disabled rev demo", async () => {
    const footer = await render("Footer", { mode: "developer", onSwitch: () => {} });
    assert.ok(footer.includes("Exit Developer Mode") && footer.includes("React / Vite"));
    assert.ok((await render("Footer", { mode: "professional" })).includes("build something meaningful."));
    const lab = await render("EngineeringLab");
    assert.ok(lab.includes("Connected systems") && !lab.includes("rev-pedal"));
  });

  await t.test("portrait HUD is developer-only", async () => {
    const props = { ready: true, onSwitch: () => {} };
    const developer = await render("PortraitReveal", { ...props, mode: "developer" });
    const professional = await render("PortraitReveal", { ...props, mode: "professional" });
    assert.ok(developer.includes("portrait-hud") && developer.includes("PROFILE FRAME"));
    assert.ok(!professional.includes("portrait-hud"));
  });

  await t.test("all developer boot stages and the original professional return", async () => {
    for (const stage of DEVELOPER_BOOT_STAGES) {
      const transition = { target: "developer", stage: stage.id, reduced: false, duration: 2850 };
      const markup = await render("ModeTransition", { transition });
      assert.ok(markup.includes("developer-boot") && markup.includes(stage.progress + "%"));
      if (["identity", "online"].includes(stage.id)) {
        assert.ok(markup.includes("Tharagan") && markup.includes("Sivanesathurai."));
      } else {
        assert.ok(!markup.includes("boot-identity"));
      }
    }
    const professional = await render("ModeTransition", { transition: { target: "professional", stage: "identity", reduced: false, duration: 1850 } });
    assert.ok(professional.includes("Professional workspace ready") && !professional.includes("developer-boot"));
  });
});
