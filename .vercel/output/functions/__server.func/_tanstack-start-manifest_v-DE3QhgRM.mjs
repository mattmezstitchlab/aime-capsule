// node_modules/.nitro/vite/services/ssr/assets/_tanstack-start-manifest_v-DE3QhgRM.js
var tsrStartManifest = () => ({ routes: {
	__root__: {
		filePath: "/workspace/src/routes/__root.tsx",
		children: [
			"/",
			"/application",
			"/capsule",
			"/espaces"
		],
		preloads: ["/assets/index-CmCf_EUE.js"],
		scripts: [{ attrs: {
			type: "module",
			async: !0,
			src: "/assets/index-CmCf_EUE.js"
		} }]
	},
	"/": {
		filePath: "/workspace/src/routes/index.tsx",
		children: void 0,
		preloads: [
			"/assets/routes-CVpnt2l3.js",
			"/assets/seed-B_UcBTDs.js",
			"/assets/formulaEngine-DlMNOhm6.js",
			"/assets/autopilotEngine-oN8kXnSo.js",
			"/assets/circlePlus-4iwa0S0L.js",
			"/assets/journeys-BnR0Xd9j.js"
		]
	},
	"/capsule": {
		filePath: "/workspace/src/routes/capsule.tsx",
		children: void 0,
		preloads: [
			"/assets/capsule-BMUIXq3M.js",
			"/assets/seed-B_UcBTDs.js",
			"/assets/formulaEngine-DlMNOhm6.js",
			"/assets/circlePlus-4iwa0S0L.js",
			"/assets/store-Co69CE_i.js"
		]
	},
	"/espaces": {
		filePath: "/workspace/src/routes/espaces.tsx",
		children: ["/espaces/$spaceId", "/espaces/"],
		preloads: ["/assets/espaces-DCnGP_Os.js"]
	},
	"/espaces/$spaceId": {
		filePath: "/workspace/src/routes/espaces.$spaceId.tsx",
		children: void 0,
		preloads: [
			"/assets/espaces._spaceId-DwSBZipy.js",
			"/assets/seed-B_UcBTDs.js",
			"/assets/store-Co69CE_i.js",
			"/assets/journeys-BnR0Xd9j.js"
		]
	},
	"/espaces/": {
		filePath: "/workspace/src/routes/espaces.index.tsx",
		children: void 0,
		preloads: [
			"/assets/espaces.index-Czu3VYfW.js",
			"/assets/seed-B_UcBTDs.js",
			"/assets/store-Co69CE_i.js"
		]
	}
} });
export { tsrStartManifest };
