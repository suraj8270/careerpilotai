import cors from 'cors';

const PORT = process.env.PORT || 5000;
const allowedOrigins = ['http://localhost:5173', process.env.CLIENT_URL].filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});