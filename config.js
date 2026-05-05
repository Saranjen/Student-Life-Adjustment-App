const config = {
  host: process.env.MYSQL_HOST || "localhost",
  user: process.env.MYSQL_USER,
  port: process.env.MYSQL_PORT || "3306",
  password: process.env.MYSQL_PASSWORD,
  database: process.env.MYSQL_DATABASE,
  timezone: process.env.MYSQL_TIMEZONE || "UTC",
};

export default config;
