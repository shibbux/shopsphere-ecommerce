// Single place that resolves the JWT secret, so token signing and token
// verification can never drift apart. If JWT_SECRET is missing we fall back
// to a clearly-warned development secret instead of throwing at request time
// (which used to surface to users as a 500 on register/login).
let warned = false;

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (!warned) {
    warned = true;
    console.warn(
      '[ShopSphere] WARNING: JWT_SECRET is not set — using an insecure development-only fallback secret.\n' +
        '  Set JWT_SECRET in server/.env (see server/.env.example) before deploying.'
    );
  }
  return 'shopsphere_dev_only_secret_change_me';
};

module.exports = getJwtSecret;
