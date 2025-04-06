const { initializeApp, cert } = await import("firebase-admin/app");
const { getAuth } = await import("firebase-admin/auth");

const { default: serviceAccount } = await import("./serviceAccountKey.json", {
    assert: { type: "json" },
});

initializeApp({
    credential: cert(serviceAccount),
});

const adminAuth = getAuth();

export { adminAuth };
