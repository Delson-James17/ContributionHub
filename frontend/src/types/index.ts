export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "manager" | "contributor";
  createdAt?: string;
}
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: "manager" | "contributor";
}
@keyframes slideDown {
  0% {
    opacity: 0;
    transform: translateY(-12px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes shake {
  0% { transform: translateX(0); }
  20% { transform: translateX(-5px); }
  40% { transform: translateX(5px); }
  60% { transform: translateX(-5px); }
  80% { transform: translateX(5px); }
  100% { transform: translateX(0); }
}

.shake {
  animation: shake 0.4s ease;
}
