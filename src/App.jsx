
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  History,
  Settings,
  Menu,
  X,
  CircleDollarSign,
  Bell,
  UserRound,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Eye,
  EyeOff,
  RefreshCw,
  Info,
  Download,
  Clock3,
  ShieldCheck,
  User,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  LogOut,
  LogIn,
  Mail,
  Key,
  Phone,
  Search,
} from "lucide-react";
import Logo from "./assets/tmrx-global-3.png";
import { useUser } from "./contexts/userProvider";
import Swal from "sweetalert2";
import { useMarket } from "./contexts/marketProvider";
import PaystackCheckout from "./components/paystackCheckout";
import axios from "axios";
import { backendUrl } from "./constants/backendUrl";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Buy / Sell", icon: ArrowLeftRight },
  { label: "Wallet", icon: Wallet },
  { label: "Transactions", icon: History },
  { label: "Settings", icon: Settings },
];

const coinRates = {
  USDT: 1430,
  BTC: 168450000,
  ETH: 6250000,
};
const marketCoins = [
  {
    name: "Bitcoin",
    symbol: "BTC",
    price: "₦168,450,000",
    change: "+2.45%",
    positive: true,
    color: "bg-orange-100 text-orange-600",
    icon: "₿",
  },
  {
    name: "Ethereum",
    symbol: "ETH",
    price: "₦6,250,000",
    change: "+1.82%",
    positive: true,
    color: "bg-indigo-100 text-indigo-600",
    icon: "Ξ",
  },
  {
    name: "Tether",
    symbol: "USDT",
    price: "₦1,520",
    change: "-0.35%",
    positive: false,
    color: "bg-emerald-100 text-emerald-700",
    icon: "₮",
  },
];

const sampleTransactions = [
  {
    id: "CT-DEMO-001",
    type: "Deposit",
    description: "Wallet funding",
    amount: 25000,
    status: "Completed",
    date: "Example transaction",
  },
  {
    id: "CT-DEMO-002",
    type: "Buy",
    description: "USDT purchase",
    amount: -10000,
    status: "Completed",
    date: "Example transaction",
  },
  {
    id: "CT-DEMO-003",
    type: "Withdraw",
    description: "Bank withdrawal",
    amount: -5000,
    status: "Pending",
    date: "Example transaction",
  },
];

const formatNaira = (amount) =>
  `₦${Number(amount || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
function App() {
  const {
    user,
    userData,
    loading,
    register,
    login,
    logout,
    forgotPassword,
    verifyEmail,
    verifyResetCode,
    resetPassword,
    resendVerificationCode,
    editUser
  } = useUser();
  const { markets, connected, exchangeRate, supportedNetworks } = useMarket();
  // Authentication state
  const [registerData, setRegisterData] = useState({
    fullname: "",
    email: "",
    phone: "",
    password: "",
  });

  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [authEmail, setAuthEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [auth, setAuth] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [orderTransactions, setOrderTransactions] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [depositTransactions, setDepositTransactions] = useState([]);
  const [depositsLoading, setDepositsLoading] = useState(false);
  const transactionsPerPage = 10;

  const getOrderHistory = async () => {
    try {
      setOrdersLoading(true);

      const response = await axios.get(`${backendUrl}/order/history`, {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("authToken")}`
        }
      });

      const result = response.data;
      if (result.status) {
        setOrderTransactions(Array.isArray(result.data) ? result.data : []);
      }
    } catch (error) {
      console.error(
        "Order history error:",
        error.response?.data?.message || error.message
      );
    } finally {
      setOrdersLoading(false);
    }
  };
  const getDepositHistory = async () => {
    try {
      setDepositsLoading(true);

      const response = await axios.get(`${backendUrl}/deposit/history`, {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("authToken")}`
        }
      });

      const result = response.data;

      if (result.status) {
        setDepositTransactions(
          Array.isArray(result.data) ? result.data : []
        );
      }
    } catch (error) {
      console.error(
        "Deposit history error:",
        error.response?.data?.message || error.message
      );
    } finally {
      setDepositsLoading(false);
    }
  };
  const getTransactionHistory = async () => {
    try {
      setTransactionsLoading(true);

      const response = await axios.get(`${backendUrl}/payment/history`, {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("authToken")}`
        }
      });

      const result = response.data;
      if (result.status) {
        setTransactions(Array.isArray(result.data) ? result.data : []);
      }
    } catch (error) {
      console.error(
        "Transaction history error:",
        error.response?.data?.message || error.message
      );
    } finally {
      setTransactionsLoading(false);
    }
  };

  const refreshAllTransactions = async () => {
    await Promise.all([
      getTransactionHistory(),
      getOrderHistory(),
      getDepositHistory()
    ]);
  };

  useEffect(() => {
    if (user) {
      refreshAllTransactions();
    } else {
      setTransactions([]);
      setOrderTransactions([]);
      setDepositTransactions([]);
      setCurrentPage(1);
    }
  }, [user]);

  const exportTransactions = () => {
    if (allTransactions.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No transactions",
        text: "You don't have any transactions to export yet."
      });
      return;
    }

    const headers = [
      "Reference",
      "Type",
      "Description",
      "Coin",
      "Coin Amount",
      "Order Amount (NGN)",
      "Processing Fee (NGN)",
      "Final Amount (NGN)",
      "Currency",
      "Status",
      "Date"
    ];

    const rows = allTransactions.map((transaction) => [
      transaction.id,
      transaction.type,
      transaction.description,
      transaction.coin || "",
      transaction.coinAmount || "",
      transaction.orderAmount ?? "",
      transaction.processingFee ?? "",
      transaction.amount,
      transaction.currency,
      transaction.status,
      transaction.date
    ]);

    const csvContent = [headers, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tmrx-global-transactions.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const verifyPayment = async (reference) => {
    try {
      const response = await axios.post(
        `${backendUrl}/payment/verify`,
        { reference },
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("authToken")}`
          }
        }
      );

      const result = response.data;

      if (!result.status) {
        throw new Error(result.message);
      }

      // Immediately update wallet information
      editUser(result.data.user);
      await getTransactionHistory();
      // Show success notification
      await Swal.fire({
        icon: "success",
        title: "Payment Successful!",
        text: `₦${Number(result.data.amount).toLocaleString("en-NG")} has been added to your wallet.`,
        confirmButtonColor: "#059669"
      });

      // Close wallet modal
      closeWalletAction();

      return result;

    } catch (error) {
      console.error("Payment verification failed:", error);

      Swal.fire({
        icon: "error",
        title: "Verification Failed",
        text: error.response?.data?.message || error.message
      });

      throw error;
    }
  };
  const switchAuth = (next) => {
    setAuth(next);
    setAuthError("");
    setAuthSuccess("");

    if (next === "Forgot Password" || next === "Login" || next === "Register") {
      setResetCode("");
      setResetToken("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const closeAuth = () => {
    setAuth("");
    setAuthError("");
    setAuthSuccess("");
    setAuthLoading(false);
  };

  // All authentication requests now go through userProvider.jsx.
  // All authentication requests now go through userProvider.jsx.
  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    setAuthLoading(true);

    try {
      if (auth === "Login") {
        const result = await login({
          email: loginData.email.trim().toLowerCase(),
          password: loginData.password,
        });

        closeAuth();

        await Swal.fire({
          title: "Welcome back",
          text: result.message || "Login successful.",
          icon: "success",
        });
      } else if (auth === "Register") {
        const result = await register({
          ...registerData,
          fullname: registerData.fullname.trim(),
          email: registerData.email.trim().toLowerCase(),
          phone: registerData.phone.trim(),
        });

        setAuthEmail(registerData.email.trim().toLowerCase());
        setResetCode("");
        setAuthSuccess(
          result.message ||
          "If registration was accepted, check your email for the verification code."
        );
        setAuth("Verify Email");
      } else if (auth === "Forgot Password") {
        const email = authEmail.trim().toLowerCase();

        if (!email) {
          throw new Error("Please enter your email address.");
        }

        await forgotPassword(email);

        setAuthEmail(email);
        setResetCode("");
        setResetToken("");
        setNewPassword("");
        setConfirmPassword("");

        setAuthSuccess(
          "If an account exists for this email, a password-reset code has been sent."
        );

        setAuth("Verify Reset Code");
      } else if (auth === "Verify Email") {
        const result = await verifyEmail(
          authEmail.trim().toLowerCase(),
          resetCode.trim()
        );

        setResetCode("");
        setAuthSuccess(
          result.message ||
          "Email verified successfully. You can now log in."
        );
        setAuth("Login");
      } else if (auth === "Verify Reset Code") {
        const result = await verifyResetCode(
          authEmail.trim().toLowerCase(),
          resetCode.trim()
        );

        if (result?.status !== true) {
          throw new Error(
            result?.message || "The verification code could not be verified."
          );
        }

        if (
          typeof result.resetToken !== "string" ||
          result.resetToken.trim() === ""
        ) {
          throw new Error(
            "The server verified the code but did not return a reset token. Please check your backend controller."
          );
        }

        setResetToken(result.resetToken);
        setResetCode("");
        setAuthSuccess(
          "Code verified. You can now create a new password."
        );

        setAuth("Reset Password");
      } else if (auth === "Reset Password") {
        if (newPassword.length < 8) {
          throw new Error(
            "Your new password must contain at least 8 characters."
          );
        }

        if (newPassword !== confirmPassword) {
          throw new Error("The passwords do not match.");
        }

        if (!resetToken) {
          throw new Error(
            "Your password-reset session is missing. Please verify your code again."
          );
        }

        const result = await resetPassword({
          email: authEmail.trim().toLowerCase(),
          resetToken,
          password: newPassword,
        });

        setLoginData((current) => ({
          ...current,
          email: authEmail.trim().toLowerCase(),
          password: "",
        }));

        setNewPassword("");
        setConfirmPassword("");
        setResetCode("");
        setResetToken("");

        setAuthSuccess(
          result.message ||
          "Password reset successfully. You can now log in."
        );

        setAuth("Login");
      }
    } catch (error) {
      setAuthError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  // Keep this handler separate from handleAuthSubmit.
  const handleResendCode = async () => {
    setAuthError("");
    setAuthSuccess("");
    setAuthLoading(true);

    try {
      const email = authEmail.trim().toLowerCase();

      if (!email) {
        throw new Error("Please enter your email address.");
      }

      if (auth === "Verify Email") {
        await resendVerificationCode(email);
      } else if (auth === "Verify Reset Code") {
        await forgotPassword(email);
      } else {
        throw new Error("There is no verification code to resend.");
      }

      setAuthSuccess(
        "If the email is eligible, a new code has been sent."
      );
    } catch (error) {
      setAuthError(error.message || "Unable to resend the code.");
    } finally {
      setAuthLoading(false);
    }
  };

  // Dashboard state — all hooks must remain at the top level of App().
  const [activePage, setActivePage] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(false);
  const [tradeType, setTradeType] = useState("buy");
  const [selectedCoin, setSelectedCoin] = useState("USDT");
  const [selectedNetwork, setSelectedNetwork] = useState("");
  const [tradeAmount, setTradeAmount] = useState(0);
  const [walletAction, setWalletAction] = useState("");
  const [actionAmount, setActionAmount] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [transactionFilter, setTransactionFilter] = useState("All");
  const [transactionSearch, setTransactionSearch] = useState("");
  const [settingsTab, setSettingsTab] = useState("Profile");

  const [notifications, setNotifications] = useState({
    transactions: true,
    security: true,
    market: false,
  });
  useEffect(() => {
    setCurrentPage(1);
  }, [transactionSearch, transactionFilter]);
  const [securitySettings, setSecuritySettings] = useState({
    twoFactor: false,
  });

  const coinAmount = Number(tradeAmount) || 0;
  const estimatedAmount = coinRates[selectedCoin] * coinAmount;

  const pageClass =
    "mx-auto max-w-[1400px] px-4 py-7 sm:px-7 sm:py-9 lg:px-9";

  const goTo = (page) => {
    setActivePage(page);
    setMenuOpen(false);
    setActionMessage("");
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Log out?",
      text: "You will need to log in again to access your account.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Log out",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#153c2a",
    });

    if (!result.isConfirmed) return;

    logout();
    closeAuth();
    setBalanceVisible(false);
    goTo("Dashboard");

    await Swal.fire({
      title: "Logged out",
      text: "You have been logged out successfully.",
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const openWalletAction = (action) => {
    setWalletAction(action);
    setActionAmount("");
    setActionMessage("");
  };

  const closeWalletAction = () => {
    setWalletAction("");
    setActionAmount("");
    setActionMessage("");
  };

  const handleWalletAction = (event) => {
    event.preventDefault();

    if (!Number(actionAmount) || Number(actionAmount) <= 0) {
      setActionMessage(
        "Enter a valid amount greater than zero."
      );
      return;
    }

    setActionMessage(
      "Preview only. No funds have moved. Payment and withdrawal processing will be connected later."
    );
  };

  const renderBalanceCard = (compact = false) => (
    <div
      className={`rounded-2xl bg-gradient-to-br from-[#153c2a] to-[#245b3b] text-white ${compact ? "p-6" : "p-6 sm:p-8"
        }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-[#c6dace]">
          <Wallet size={19} />
          Available NGN balance

          {user != null && (
            <button
              onClick={() => setBalanceVisible(!balanceVisible)}
              className="rounded-lg p-1 hover:bg-white/10"
              aria-label={
                balanceVisible ? "Hide balance" : "Show balance"
              }
            >
              {balanceVisible ? (
                <Eye size={17} />
              ) : (
                <EyeOff size={17} />
              )}
            </button>
          )}
        </div>

        <span className="rounded-full bg-white/10 px-3 py-1 text-xs">
          NGN Wallet
        </span>
      </div>

      {user != null ? (
        <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
          {balanceVisible
            ? `₦${Number(userData?.wallet ?? 0).toLocaleString("en-NG")}`
            : "••••••"}
        </h2>
      ) : (
        <h2 className="mt-6 text-2xl font-bold tracking-tight sm:text-4xl">
          Login to view balance
        </h2>
      )}

      <p className="mt-2 text-xs text-[#c6dace]">
        Wallet balance — your TMRX Global wallet funds
      </p>

      {user != null && (
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            onClick={() => openWalletAction("Add Funds")}
            className="inline-flex items-center gap-2 rounded-xl bg-[#a4f2b7] px-5 py-3 text-sm font-bold text-[#102b20] transition hover:bg-[#c0f8cd]"
          >
            <Plus size={17} />
            Add funds
          </button>

          <button
            onClick={() => openWalletAction("Withdraw")}
            className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <ArrowUpRight size={17} />
            Withdraw
          </button>
        </div>
      )}
    </div>
  );



  // Define coinDetails outside the component/function to keep it clean and performant
  const coinDetailsConfig = {
    BTCUSDT: {
      name: "Bitcoin",
      icon: "₿",
      color: "bg-orange-100 text-orange-600"
    },
    ETHUSDT: {
      name: "Ethereum",
      icon: "Ξ",
      color: "bg-indigo-100 text-indigo-600"
    },
    // Change this key to match whatever your API is actually sending for Tether!
    USDCUSDT: {
      name: "Tether",
      icon: "₮",
      color: "bg-green-100 text-green-600"
    }
  };
  const renderMarketCards = () => (
    <div>
      {!connected && (
        <p className="mb-4 text-xs text-amber-600">
          Reconnecting to live market data...
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {markets
          .filter((coin) => coinDetailsConfig[coin.symbol])
          .map((coin) => {
            const change = Number(coin.price24hPcnt) * 100;
            const positive = change >= 0;

            const details = coinDetailsConfig[coin.symbol] || {
              name: coin.symbol,
              icon: coin.symbol.charAt(0),
              color: "bg-gray-100 text-gray-600"
            };

            const dollarPrice = Number(coin.lastPrice);

            const nairaPrice = exchangeRate !== null
              ? dollarPrice * exchangeRate
              : null;

            const formattedNaira = nairaPrice !== null
              ? `₦${nairaPrice.toLocaleString("en-NG", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}`
              : "Loading rate...";

            const formattedDollar = `$${dollarPrice.toLocaleString("en-US", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 8
            })}`;

            return (
              <div
                key={coin.symbol}
                className="rounded-2xl border border-[#e7ece8] bg-white p-5 transition hover:border-[#b6d9bf]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-full text-xl font-bold ${details.color}`}
                    >
                      {details.icon}
                    </div>

                    <div>
                      <h3 className="text-sm font-bold">
                        {details.name}
                      </h3>

                      <p className="mt-1 text-xs text-[#829087]">
                        {coin.symbol}
                      </p>
                    </div>
                  </div>

                  {positive ? (
                    <TrendingUp
                      size={19}
                      className="text-emerald-600"
                    />
                  ) : (
                    <TrendingDown
                      size={19}
                      className="text-red-500"
                    />
                  )}
                </div>

                {/* Naira price */}
                <p className="mt-6 text-xl font-bold tracking-tight">
                  {formattedNaira}
                </p>

                {/* Dollar price */}
                <p className="mt-1 text-xs text-[#829087]">
                  {formattedDollar} USD
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-xs text-[#829087]">
                    24h change
                  </span>

                  <span
                    className={`rounded-md px-2 py-1 text-xs font-semibold ${positive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-600"
                      }`}
                  >
                    {positive ? "+" : ""}
                    {change.toFixed(2)}%
                  </span>
                </div>
              </div>
            );
          })}
      </div>

      {markets.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-500">
          Waiting for market data...
        </p>
      )}
    </div>
  );
  const renderTradeForm = () => {
    const selectedMarket = markets.find(
      (coin) => coin.symbol === `${selectedCoin}USDT`
    );

    const selectedCoinUsd = selectedMarket
      ? Number(selectedMarket.lastPrice)
      : selectedCoin === "USDT"
        ? 1
        : 0;

    const selectedCoinNgn = exchangeRate
      ? selectedCoinUsd * exchangeRate
      : 0;

    const coinAmount = Number(tradeAmount) || 0;
    const estimatedAmount = coinAmount * selectedCoinNgn;

    const coinNames = {
      BTC: "Bitcoin",
      ETH: "Ethereum",
      USDT: "Tether"
    };

    const availableCoins = [
      ...markets.map((coin) => ({
        symbol: coin.symbol.replace("USDT", ""),
        pair: coin.symbol,
        name: coinNames[coin.symbol.replace("USDT", "")]
          || coin.symbol.replace("USDT", "")
      })),
      ...(!markets.some((coin) => coin.symbol === "BTCUSDT")
        ? []
        : []),
    ];

    // Add USDT as a base stablecoin.
    if (!availableCoins.some((coin) => coin.symbol === "USDT")) {
      availableCoins.unshift({
        symbol: "USDT",
        pair: "USDT",
        name: "Tether"
      });
    }

    return (
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">

        {/* Trade form */}
        <div className="rounded-2xl border border-[#e7ece8] bg-white p-5 sm:p-7 xl:col-span-2">

          <div className="grid grid-cols-2 rounded-xl bg-[#f3f6f3] p-1">
            {["buy", "sell"].map((type) => (
              <button
                key={type}
                onClick={() => setTradeType(type)}
                className={`rounded-lg py-3 text-sm font-semibold capitalize transition ${tradeType === type
                  ? "bg-[#153c2a] text-white shadow-sm"
                  : "text-[#829087] hover:text-[#17251e]"
                  }`}
              >
                {type === "buy" ? "Buy Crypto" : "Sell Crypto"}
              </button>
            ))}
          </div>

          <div className="mt-7">
            <label
              htmlFor="coin"
              className="mb-2 block text-sm font-semibold"
            >
              Select cryptocurrency
            </label>

            <select
              id="coin"
              value={selectedCoin}
              onChange={(e) => {
                setSelectedCoin(e.target.value);
                setSelectedNetwork("");
              }}
              className="w-full rounded-xl border border-[#dfe7e1] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#34834e]"
            >
              {[...availableCoins]
                .sort((a, b) => a.symbol.localeCompare(b.symbol))
                .map((coin) => (
                  <option
                    key={coin.pair}
                    value={coin.symbol}
                  >
                    {coin.symbol} — {coin.name}
                  </option>
                ))}
            </select>

            {!connected && (
              <p className="mt-2 text-xs text-amber-600">
                Reconnecting to live market data...
              </p>
            )}
          </div>
          {tradeType === "sell" && (
            <div className="mt-4">
              <label className="mb-2 block text-sm font-medium">
                Select Network
              </label>

              <select
                value={selectedNetwork}
                onChange={(e) => setSelectedNetwork(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-green-600"
              >
                <option value="">Choose network</option>

                {(supportedNetworks[selectedCoin] || []).map((network) => (
                  <option key={network} value={network}>
                    {network}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="mt-5">
            <label
              htmlFor="trade-amount"
              className="mb-2 block text-sm font-semibold"
            >
              Trade amount ({selectedCoin})
            </label>

            <input
              id="trade-amount"
              type="number"
              min="0"
              step="any"
              value={tradeAmount}
              onChange={(event) => setTradeAmount(event.target.value)}
              placeholder="Enter amount"
              className="w-full rounded-xl border border-[#dfe7e1] px-4 py-3.5 text-sm outline-none focus:border-[#34834e]"
            />
          </div>

          {/* Trade estimate */}
          <div className="mt-5 rounded-xl bg-[#f5f9f5] p-4">

            <div className="flex items-center justify-between gap-3">
              <span className="text-sm text-[#64786a]">
                Estimated naira amount
              </span>

              <span className="text-right text-base font-bold">
                {exchangeRate
                  ? `₦${estimatedAmount.toLocaleString("en-NG", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}`
                  : "Loading rate..."}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-sm text-[#64786a]">
                Estimated {tradeType === "buy"
                  ? "crypto to receive"
                  : "crypto to send"}
              </span>

              <span className="text-right text-base font-bold">
                {coinAmount.toLocaleString("en-US", {
                  maximumFractionDigits: 8
                })} {selectedCoin}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[#e1ebe2] pt-3 text-xs text-[#829087]">
              <span>NGN rate</span>

              <span>
                ₦{selectedCoinNgn.toLocaleString("en-NG", {
                  maximumFractionDigits: 2
                })} / {selectedCoin}
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between text-xs text-[#829087]">
              <span>USD market price</span>

              <span>
                ${selectedCoinUsd.toLocaleString("en-US", {
                  maximumFractionDigits: 8
                })}
              </span>
            </div>

            {!selectedCoinUsd && (
              <p className="mt-3 text-xs text-amber-600">
                Market price unavailable for this coin.
              </p>
            )}
          </div>

          <button
            onClick={() => {
              if (user == null) {
                Swal.fire({
                  title: "Login required",
                  text: "Login to place an order.",
                  icon: "info",
                });
              } else {
                goTo("Order Preview");
              }
            }}
            disabled={
              coinAmount <= 0 ||
              selectedCoinUsd <= 0 ||
              !exchangeRate
            }
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#153c2a] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#245b3b] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowLeftRight size={18} />
            Review {tradeType === "buy" ? "Buy" : "Sell"} Order
          </button>
        </div>

        {/* Information panel */}
        <div className="h-fit rounded-2xl border border-[#e7ece8] bg-white p-6">

          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf8ef] text-[#34834e]">
            <Info size={22} />
          </div>

          <h3 className="mt-5 text-base font-bold">
            Before you trade
          </h3>

          <div className="mt-4 space-y-4 text-sm leading-6 text-[#64786a]">

            <p>
              <strong className="text-[#23372b]">
                Exchange rate
              </strong>
              <br />
              Market prices are converted to naira using the latest
              available USD/NGN reference rate.
            </p>

            <p>
              <strong className="text-[#23372b]">
                Market availability
              </strong>
              <br />
              Only cryptocurrencies with available market prices
              can be selected for estimates.
            </p>

            <p>
              <strong className="text-[#23372b]">
                Payment and settlement
              </strong>
              <br />
              Real transactions require secure payment verification
              and appropriate settlement.
            </p>

            <p>
              <strong className="text-[#23372b]">
                Order status
              </strong>
              <br />
              Pending, processing, completed, and failed states
              will be connected to the backend.
            </p>
          </div>

          {/* <div className="mt-5 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            <RefreshCw size={16} className="mt-0.5 shrink-0" />
            Demo mode: no real transaction will be executed.
          </div> */}
        </div>
      </div>
    );
  };



  const allTransactions = [
    ...transactions.map((transaction) => {
      const date = new Date(transaction.date);
      const validDate = !Number.isNaN(date.getTime());

      return {
        id: transaction.reference,
        type: "Deposit",
        description: "Wallet deposit via Paystack",
        amount: Number(transaction.amount),
        currency: transaction.currency || "NGN",
        status: String(transaction.status).toLowerCase() === "success"
          ? "Completed"
          : transaction.status,
        date: validDate ? date.toLocaleString("en-NG") : "Date unavailable",
        timestamp: validDate ? date.getTime() : 0
      };
    }),
    ...orderTransactions.map((order) => {
      const date = new Date(order.date);
      const validDate = !Number.isNaN(date.getTime());
      const type = String(order.type || "").toLowerCase();

      return {
        id: order.reference,
        type,
        description: `${order.coinAmount} ${order.coin} ${type} order`,
        amount: Number(order.finalAmount),
        currency: "NGN",
        status: order.status,
        date: validDate ? date.toLocaleString("en-NG") : "Date unavailable",
        timestamp: validDate ? date.getTime() : 0,
        orderAmount: Number(order.orderAmount),
        processingFee: Number(order.processingFee),
        processingFeeRate: Number(order.processingFeeRate ?? 0.03),
        coin: order.coin,
        coinAmount: String(order.coinAmount)
      };
    })
  ];

  const filteredTransactions = allTransactions
    .sort((a, b) => b.timestamp - a.timestamp)
    .filter((transaction) => {
      const search = transactionSearch.trim().toLowerCase();
      const searchableText = [
        transaction.id,
        transaction.description,
        transaction.type,
        transaction.coin || ""
      ].join(" ").toLowerCase();

      const matchesSearch = searchableText.includes(search);
      const matchesFilter = transactionFilter === "All" ||
        transaction.type.toLowerCase() === transactionFilter.toLowerCase();

      return matchesSearch && matchesFilter;
    });

  const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);
  const startIndex = (currentPage - 1) * transactionsPerPage;
  const currentTransactions = filteredTransactions.slice(
    startIndex,
    startIndex + transactionsPerPage
  );

  const renderDashboard = () => (
    <section className={pageClass}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#378a56]">
            YOUR CRYPTO SPACE
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-[#7c8980]">
            Manage your cryptocurrency in one place.
          </p>
        </div>
      </div>

      <div className="relative mb-7 flex min-h-[220px] items-center justify-between gap-5 overflow-hidden rounded-2xl bg-gradient-to-br from-[#153c2a] to-[#245b3b] p-6 text-white sm:p-9">
        <div className="relative z-10 max-w-xl">
          <p className="text-[10px] font-bold tracking-[2px] text-[#a4f2b7]">
            WELCOME TO TMRX GLOBAL
          </p>

          <h2 className="mt-4 text-2xl font-bold leading-tight sm:text-4xl">
            Your crypto journey starts here.
          </h2>

          <p className="mt-4 max-w-md text-sm leading-6 text-[#c6dace]">
            Explore digital assets and manage your trading workspace.
          </p>

          <button
            onClick={() => goTo("Buy / Sell")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#a4f2b7] px-5 py-3 text-sm font-bold text-[#102b20] hover:bg-[#c0f8cd]"
          >
            Explore trading
            <ChevronRight size={17} />
          </button>
        </div>

        <CircleDollarSign
          size={100}
          strokeWidth={1}
          className="hidden shrink-0 text-[#a4f2b7]/70 sm:block"
        />
      </div>

      {renderBalanceCard()}

      <div className="mt-9">
        <div className="mb-5">
          <h2 className="text-lg font-bold">Market overview</h2>
          <p className="mt-1 text-xs text-[#829087]">
            Example cryptocurrency prices in naira
          </p>
        </div>
        {renderMarketCards()}
      </div>

      <div className="mt-9">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Quick navigation</h2>
          <span className="text-xs text-[#89958d]">
            Explore your workspace
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {navigation.slice(1).map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => goTo(label)}
              className="group flex items-center gap-4 rounded-2xl border border-[#e7ece8] bg-white p-5 text-left transition hover:border-[#9ad9aa] hover:shadow-lg hover:shadow-[#153c2a]/5"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf8ef] text-[#34834e]">
                <Icon size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{label}</p>
                <p className="mt-1 text-xs text-[#829087]">
                  Explore {label.toLowerCase()}
                </p>
              </div>
              <ChevronRight size={18} className="text-[#a1ada4]" />
            </button>
          ))}
        </div>
      </div>

      {/* <div className="mt-8 flex items-start gap-3 rounded-xl border border-[#e7ece8] bg-white p-4">
        <Info size={19} className="mt-0.5 shrink-0 text-[#34834e]" />
        <div>
          <p className="text-sm font-semibold">Demo environment</p>
          <p className="mt-1 text-xs leading-5 text-[#829087]">
            Prices, balances, and transactions are examples. Live market
            data, payments, and real transactions are not connected.
          </p>
        </div>
      </div> */}
    </section>
  );

  const renderWallet = () => (
    <section className={pageClass}>
      <div className="mb-7">
        <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#378a56]">
          YOUR MONEY
        </p>
        <h1 className="text-2xl font-bold sm:text-3xl">My Wallet</h1>
        <p className="mt-2 text-sm text-[#829087]">
          Manage your naira balance and explore supported assets.
        </p>
      </div>

      {renderBalanceCard()}

      <div className="mt-9">
        <div className="mb-5">
          <h2 className="text-lg font-bold">Supported assets</h2>
          <p className="mt-1 text-xs text-[#829087]">
            Illustrative prices in Nigerian naira
          </p>
        </div>
        {renderMarketCards()}
      </div>

      <div className="mt-9 rounded-2xl border border-[#e7ece8] bg-white p-6">
        <div className="flex items-center gap-3">
          <History size={22} className="text-[#34834e]" />
          <div>
            <h2 className="text-lg font-bold">Recent activity</h2>
            <p className="mt-1 text-xs text-[#829087]">
              Your wallet activity
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center py-8 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#edf8ef] text-[#34834e]">
            <Clock3 size={23} />
          </div>
          <h3 className="mt-4 text-sm font-bold">
            {user != null ? "No real activity yet" : "Access restricted"}
          </h3>
          <p className="mt-2 max-w-sm text-sm leading-6 text-[#829087]">
            {user != null
              ? "Real deposits, withdrawals, and trades will appear here after the wallet backend is connected."
              : "Login to view recent activities."}
          </p>

          {user != null ? (
            <button
              onClick={() => goTo("Transactions")}
              className="mt-5 text-sm font-semibold text-[#34834e] hover:underline"
            >
              View transaction history
            </button>
          ) : (
            <button
              onClick={() => setAuth("Login")}
              className="mt-5 text-sm font-semibold text-[#34834e] hover:underline"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </section>
  );

  const renderTransactions = () => {
    if (!user) {
      return (
        <section className={`${pageClass} flex min-h-[65vh] items-center justify-center`}>
          <div className="w-full max-w-md rounded-2xl border border-[#e7ece8] bg-white px-6 py-12 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf8ef] text-[#34834e]">
              <History size={30} />
            </div>
            <h2 className="mt-6 text-xl font-bold text-[#23372b]">Sign in to view transactions</h2>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#829087]">
              Your deposits and buy/sell orders will appear here after you sign in.
            </p>
            <button
              onClick={() => setAuth("Login")}
              className="mt-7 w-full rounded-xl bg-[#34834e] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#286b3e]"
            >
              Sign in to continue
            </button>
            <p className="mt-4 text-xs text-[#829087]">
              Don't have an account?{" "}
              <button onClick={() => setAuth("Register")} className="font-semibold text-[#34834e] hover:underline">
                Create an account
              </button>
            </p>
          </div>
        </section>
      );
    }

    const isLoading =
      transactionsLoading || ordersLoading || depositsLoading;

    return (
      <section className={pageClass}>
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#378a56]">ACCOUNT RECORDS</p>
            <h1 className="text-2xl font-bold sm:text-3xl">Transactions</h1>
            <p className="mt-2 text-sm text-[#829087]">Track your deposits and buy/sell order history.</p>
          </div>
          <button
            onClick={exportTransactions}
            disabled={allTransactions.length === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dfe7e1] bg-white px-4 py-3 text-sm font-semibold transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={17} /> Export CSV
          </button>
        </div>

        <div className="mb-5 flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">
          <Info size={18} className="mt-0.5 shrink-0" />
          <p className="leading-6">
            This page displays recorded deposits and buy/sell orders. An order status is only the status stored in the app; it does not prove real crypto settlement.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e7ece8] bg-white p-5 sm:p-7">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-[#dfe7e1] px-4">
              <Search size={18} className="shrink-0 text-[#829087]" />
              <input
                value={transactionSearch}
                onChange={(event) => setTransactionSearch(event.target.value)}
                placeholder="Search reference, coin or transaction"
                className="w-full py-3.5 text-sm outline-none"
              />
              {transactionSearch && (
                <button onClick={() => setTransactionSearch("")} className="text-xs font-semibold text-[#829087] hover:text-red-500">
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <SlidersHorizontal size={18} className="shrink-0 text-[#829087]" />
              <select
                value={transactionFilter}
                onChange={(event) => setTransactionFilter(event.target.value)}
                className="w-full rounded-xl border border-[#dfe7e1] bg-white px-4 py-3.5 text-sm outline-none focus:border-[#34834e]"
              >
                <option value="All">All transactions</option>
                <option value="Deposit">Deposits</option>
                <option value="Buy">Buy orders</option>
                <option value="Sell">Sell orders</option>
              </select>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-[#f5f9f5] p-4">
              <p className="text-xs text-[#829087]">Total records</p>
              <p className="mt-2 text-xl font-bold text-[#153c2a]">{allTransactions.length}</p>
            </div>
            <div className="rounded-xl bg-[#f5f9f5] p-4">
              <p className="text-xs text-[#829087]">Wallet Deposits</p>
              <p className="mt-2 text-xl font-bold text-emerald-700">
                {transactions.length}
              </p>
            </div>
            <div className="col-span-2 rounded-xl bg-[#f5f9f5] p-4 sm:col-span-1">
              <p className="text-xs text-[#829087]">Buy / Sell orders</p>
              <p className="mt-2 text-xl font-bold text-[#153c2a]">{orderTransactions.length}</p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#829087]">Showing {filteredTransactions.length} matching record(s)</p>
            <button
              onClick={refreshAllTransactions}
              disabled={isLoading}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#348a56] transition hover:underline disabled:opacity-50"
            >
              <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
              {isLoading ? "Refreshing..." : "Refresh history"}
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {isLoading && allTransactions.length === 0 ? (
              <div className="flex flex-col items-center py-14 text-center">
                <RefreshCw size={28} className="animate-spin text-[#34834e]" />
                <p className="mt-4 text-sm font-semibold text-[#23372b]">Loading transactions...</p>
                <p className="mt-1 text-xs text-[#829087]">Retrieving your account history.</p>
              </div>
            ) : currentTransactions.length > 0 ? (
              currentTransactions.map((transaction) => {
                const isBuy = transaction.type === "buy";
                const isSell = transaction.type === "sell";
                const isDeposit = transaction.type === "Deposit";
                const label = isBuy ? "Buy Order" : isSell ? "Sell Order" : "Wallet Deposit";
                const typeColor = isBuy
                  ? "bg-blue-50 text-blue-700"
                  : isSell
                    ? "bg-purple-50 text-purple-700"
                    : "bg-emerald-50 text-emerald-700";
                const status = String(transaction.status || "Pending");
                const isCompleted = ["completed", "success"].includes(status.toLowerCase());
                const amountLabel = isBuy
                  ? "Total to pay"
                  : isSell
                    ? "Net amount to receive"
                    : "Deposit amount";
                const amountPrefix = isBuy ? "−" : "+";

                return (
                  <div key={transaction.id} className="rounded-xl border border-[#edf0ed] p-4 transition hover:border-[#c9ddce] hover:bg-[#fcfefc]">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex min-w-0 flex-1 items-start gap-3">
                        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${isBuy ? "bg-blue-50 text-blue-700" : isSell ? "bg-purple-50 text-purple-700" : "bg-[#edf8ef] text-[#34834e]"}`}>
                          {isDeposit ? <ArrowDownLeft size={21} /> : isBuy ? <TrendingUp size={21} /> : isSell ? <TrendingDown size={21} /> : <ArrowLeftRight size={21} />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-[#23372b]">{transaction.description}</p>
                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${typeColor}`}>{label}</span>
                          </div>
                          <p className="mt-2 break-all text-xs text-[#829087]">Ref: {transaction.id}</p>
                          <p className="mt-1 text-xs text-[#829087]">{transaction.date}</p>
                        </div>
                      </div>

                      <div className="min-w-[140px] text-right">
                        <p className={`text-sm font-bold ${isBuy ? "text-amber-700" : "text-emerald-700"}`}>
                          {amountPrefix}{formatNaira(transaction.amount).slice(1)}
                        </p>
                        <p className="mt-1 text-[10px] text-[#829087]">{amountLabel}</p>
                        <span className={`mt-2 inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${isCompleted ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                          {status}
                        </span>
                      </div>
                    </div>

                    {(isBuy || isSell) && (
                      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#edf0ed] pt-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <p className="text-[10px] text-[#829087]">Coin amount</p>
                          <p className="mt-1 text-sm font-semibold text-[#23372b]">
                            {Number(transaction.coinAmount).toLocaleString("en-US", {
                              maximumFractionDigits: 8
                            })} {transaction.coin}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-[#829087]">Network</p>
                          <p className="mt-1 text-sm font-semibold text-[#23372b]">
                            {transaction.network || "Not specified"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-[#829087]">Order amount</p>
                          <p className="mt-1 text-sm font-semibold text-[#23372b]">
                            {formatNaira(transaction.orderAmount)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-[#829087]">
                            Processing fee ({(Number(transaction.processingFeeRate ?? 0.03) * 100).toFixed(0)}%)
                          </p>
                          <p className="mt-1 text-sm font-semibold text-[#23372b]">
                            {formatNaira(transaction.processingFee)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-[#829087]">Settlement status</p>
                          <p className="mt-1 text-sm font-semibold capitalize text-[#23372b]">
                            {(transaction.settlementStatus || "not_started").replaceAll("_", " ")}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#edf8ef] text-[#34834e]">
                  <History size={27} />
                </div>
                <p className="mt-4 text-sm font-semibold text-[#23372b]">
                  {allTransactions.length === 0 ? "No transactions yet" : "No matching transactions"}
                </p>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#829087]">
                  {allTransactions.length === 0
                    ? "Your wallet deposits and buy/sell orders will appear here."
                    : "Try another search term or select a different transaction filter."}
                </p>
                {transactionSearch && (
                  <button onClick={() => setTransactionSearch("")} className="mt-4 text-xs font-semibold text-[#34834e] hover:underline">
                    Clear search
                  </button>
                )}
              </div>
            )}
          </div>
          {/* Deposit Verification History */}

          <div className="mt-8 border-t border-[#edf0ed] pt-7">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-[#23372b]">
                Deposit Verification History
              </h2>
              <p className="mt-1 text-xs text-[#829087]">
                View the recorded verification attempts for your sell orders.
              </p>
            </div>

            {depositTransactions.length > 0 ? (
              <div className="space-y-3">
                {depositTransactions.map((deposit) => {
                  const history = [...(deposit.verificationHistory || [])].sort(
                    (a, b) => new Date(a.checkedAt) - new Date(b.checkedAt)
                  );

                  return (
                    <details
                      key={deposit._id}
                      className="group rounded-xl border border-[#edf0ed] bg-white"
                    >
                      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 [&::-webkit-details-marker]:hidden">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-bold text-[#23372b]">
                            {deposit.coin} · {deposit.network}
                          </p>

                          <p className="mt-1 text-xs text-[#829087]">
                            {String(deposit.amount)} {deposit.coin}
                            <span className="mx-2">·</span>
                            {history.length} verification attempt(s)
                          </p>

                          <p className="mt-1 truncate text-xs text-[#829087]">
                            TX: {deposit.txId}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-700">
                            {deposit.status}
                          </span>

                          <svg
                            className="h-4 w-4 shrink-0 text-[#64786a] transition-transform duration-200 group-open:rotate-180"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </div>
                      </summary>

                      <div className="border-t border-[#edf0ed] p-4">
                        <p className="text-xs leading-5 text-[#64786a]">
                          {deposit.verificationMessage ||
                            "No verification message available."}
                        </p>

                        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div className="rounded-lg bg-[#f5f9f5] p-3">
                            <p className="text-[10px] text-[#829087]">
                              Settlement status
                            </p>
                            <p className="mt-1 text-xs font-semibold capitalize text-[#23372b]">
                              {(deposit.settlementStatus || "not_started").replaceAll("_", " ")}
                            </p>
                          </div>

                          <div className="rounded-lg bg-[#f5f9f5] p-3">
                            <p className="text-[10px] text-[#829087]">
                              Delivery status
                            </p>
                            <p className="mt-1 text-xs font-semibold capitalize text-[#23372b]">
                              {(deposit.deliveryStatus || "not_started").replaceAll("_", " ")}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 border-t border-[#edf0ed] pt-4">
                          <p className="mb-4 text-xs font-bold text-[#23372b]">
                            Verification timeline
                          </p>

                          {history.length > 0 ? (
                            <div className="max-h-80 space-y-4 overflow-y-auto pr-2">
                              {history.map((item, index) => (
                                <div
                                  key={item._id || index}
                                  className="flex gap-3"
                                >
                                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#34834e]" />

                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold capitalize text-[#23372b]">
                                      {item.status}
                                    </p>

                                    <p className="mt-1 break-words text-xs leading-5 text-[#64786a]">
                                      {item.message}
                                    </p>

                                    <p className="mt-1 text-[10px] text-[#829087]">
                                      {item.checkedAt
                                        ? new Date(item.checkedAt).toLocaleString("en-NG")
                                        : "Date unavailable"}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-[#829087]">
                              No verification attempts recorded yet.
                            </p>
                          )}
                        </div>
                      </div>
                    </details>
                  );
                })}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#dfe7e1] py-8 text-center text-xs text-[#829087]">
                No deposit verification records yet.
              </p>
            )}
          </div>

          {totalPages > 1 && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0ed] pt-5">
              <p className="text-xs text-[#829087]">Page {currentPage} of {totalPages}</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((previous) => Math.max(previous - 1, 1))}
                  disabled={currentPage === 1}
                  className="rounded-lg border border-[#dfe7e1] px-4 py-2 text-xs font-semibold text-[#23372b] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >Previous</button>
                <button
                  onClick={() => setCurrentPage((previous) => Math.min(previous + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-[#dfe7e1] px-4 py-2 text-xs font-semibold text-[#23372b] transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >Next</button>
              </div>
            </div>
          )}
        </div>
      </section>
    );
  };

  const renderSettings = () => (
    !user ? (
      <section className={`${pageClass} flex min-h-[65vh] items-center justify-center`}>
        <div className="w-full max-w-md rounded-2xl border border-[#e7ece8] bg-white px-6 py-12 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf8ef] text-[#34834e]">
            <Settings size={30} />
          </div>

          <h2 className="mt-6 text-xl font-bold text-[#23372b]">
            Sign in to access settings
          </h2>

          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#829087]">
            Sign in to manage your profile, notification preferences, and account security settings.
          </p>

          <button
            onClick={() => setAuth("Login")}
            className="mt-7 w-full rounded-xl bg-[#34834e] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#286b3e]"
          >
            Sign in to continue
          </button>

          <p className="mt-4 text-xs text-[#829087]">
            Don't have an account?{" "}
            <button
              onClick={() => setAuth("Register")}
              className="font-semibold text-[#34834e] hover:underline"
            >
              Create an account
            </button>
          </p>
        </div>
      </section>
    ) : (
      <section className={pageClass}>
        <div className="mb-7">
          <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#378a56]">
            ACCOUNT PREFERENCES
          </p>
          <h1 className="text-2xl font-bold sm:text-3xl">Settings</h1>
          <p className="mt-2 text-sm text-[#829087]">
            Manage your profile and interface preferences.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          <div className="h-fit rounded-2xl border border-[#e7ece8] bg-white p-3">
            {[
              { label: "Profile", icon: User },
              { label: "Notifications", icon: Bell },
              { label: "Security", icon: ShieldCheck },
            ].map(({ label, icon: Icon }) => (
              <button
                key={label}
                onClick={() => setSettingsTab(label)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition ${settingsTab === label
                  ? "bg-[#edf8ef] text-[#245b3b]"
                  : "text-[#64786a] hover:bg-gray-50"
                  }`}
              >
                <Icon size={19} />
                {label}
                {settingsTab === label && (
                  <ChevronRight size={16} className="ml-auto" />
                )}
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-[#e7ece8] bg-white p-5 sm:p-7 lg:col-span-3">
            {settingsTab === "Profile" && (
              <>
                <h2 className="text-lg font-bold">
                  Profile information
                </h2>
                <p className="mt-1 text-sm text-[#829087]">
                  Your current account information.
                </p>

                <div className="mt-6 space-y-5">
                  <div>
                    <label
                      htmlFor="profile-fullname"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Full name
                    </label>
                    <input
                      id="profile-fullname"
                      value={userData?.fullname ?? ""}
                      readOnly
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-[#dfe7e1] bg-gray-50 px-4 py-3.5 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-email"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Email address
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      value={userData?.email ?? ""}
                      readOnly
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-[#dfe7e1] bg-gray-50 px-4 py-3.5 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="profile-phone"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Phone number
                    </label>
                    <input
                      id="profile-phone"
                      type="tel"
                      value={userData?.phone ?? ""}
                      readOnly
                      placeholder="Phone number"
                      className="w-full rounded-xl border border-[#dfe7e1] bg-gray-50 px-4 py-3.5 text-sm outline-none"
                    />
                  </div>

                  <p className="text-xs leading-5 text-[#829087]">
                    Profile editing will be available when an update-profile
                    endpoint is connected.
                  </p>
                </div>
              </>
            )}

            {settingsTab === "Notifications" && (
              <>
                <h2 className="text-lg font-bold">
                  Notification preferences
                </h2>
                <p className="mt-1 text-sm text-[#829087]">
                  Choose which updates you would like to receive.
                </p>

                <div className="mt-6 space-y-3">
                  {[
                    {
                      key: "transactions",
                      title: "Transaction updates",
                      description:
                        "Deposit, withdrawal, and trade status updates.",
                    },
                    {
                      key: "security",
                      title: "Security alerts",
                      description:
                        "Important account security notifications.",
                    },
                    {
                      key: "market",
                      title: "Market updates",
                      description:
                        "Optional market and price notifications.",
                    },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-[#edf0ed] p-4"
                    >
                      <div>
                        <p className="text-sm font-semibold">
                          {item.title}
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#829087]">
                          {item.description}
                        </p>
                      </div>

                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={(event) =>
                          setNotifications({
                            ...notifications,
                            [item.key]: event.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#34834e]"
                      />
                    </label>
                  ))}
                </div>

                <p className="mt-5 text-xs text-[#829087]">
                  These preferences are currently stored only in page state.
                </p>
              </>
            )}

            {settingsTab === "Security" && (
              <>
                <h2 className="text-lg font-bold">Security settings</h2>
                <p className="mt-1 text-sm text-[#829087]">
                  Security controls will be connected to your account backend.
                </p>

                <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#edf0ed] p-4">
                  <ShieldCheck
                    size={22}
                    className="shrink-0 text-[#34834e]"
                  />

                  <div className="flex-1">
                    <p className="text-sm font-semibold">
                      Two-factor authentication
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#829087]">
                      This visual setting does not activate real two-factor
                      authentication.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={securitySettings.twoFactor}
                    onChange={(event) =>
                      setSecuritySettings({
                        ...securitySettings,
                        twoFactor: event.target.checked,
                      })
                    }
                    className="mt-1 h-4 w-4 accent-[#34834e]"
                    aria-label="Toggle two-factor authentication preview"
                  />
                </div>

                <div className="mt-4 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  Security checks must be enforced by the backend.
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    )
  );

  const [orderLoading, setOrderLoading] = useState(false);
  const [txId, setTxId] = useState("");
  const [createdSellOrder, setCreatedSellOrder] = useState(null);
  const [depositLoading, setDepositLoading] = useState(false);
  const submitOrder = async () => {
    try {
      if (!user) {
        Swal.fire({
          icon: "warning",
          title: "Login required",
          text: "Please log in before submitting an order."
        });
        return;
      }

      if (orderLoading) return;

      setOrderLoading(true);

      const selectedMarket = markets.find(
        (coin) => coin.symbol === `${selectedCoin}USDT`
      );

      const selectedCoinUsd = selectedMarket
        ? Number(selectedMarket.lastPrice)
        : selectedCoin === "USDT"
          ? 1
          : 0;

      if (!selectedCoinUsd || !exchangeRate || Number(tradeAmount) <= 0) {
        throw new Error("Invalid coin amount or market rate.");
      }

      const response = await axios.post(
        `${backendUrl}/order/create`,
        {
          type: tradeType,
          coin: selectedCoin,
          coinAmount: Number(tradeAmount),
          marketPriceUsd: selectedCoinUsd,
          network: tradeType === "sell" ? selectedNetwork : null,
          exchangeRate: Number(exchangeRate)
        },
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("authToken")}`
          }
        }
      );

      const result = response.data;

      if (!result.status) {
        throw new Error(result.message || "Order submission failed.");
      }
      if (tradeType === "sell") {
        setCreatedSellOrder(result.data);
        setTxId("");
        return;
      }
      await Swal.fire({
        icon: "success",
        title: "Order submitted!",
        // html: `
        //         <div style="text-align:left">
        //             <p>Reference: <strong>${result.data.reference}</strong></p>
        //             <p>Order amount: <strong>${formatNaira(result.data.orderAmount)}</strong></p>
        //             <p>Processing fee (3%): <strong>${formatNaira(result.data.processingFee)}</strong></p>
        //             <p>Final amount: <strong>${formatNaira(result.data.finalAmount)}</strong></p>
        //             <p>Status: <strong>${result.data.status}</strong></p>
        //         </div>
        //         <!--<p style="margin-top:12px;font-size:12px;color:#829087">
        //             This is a demo order. No payment or cryptocurrency transfer has occurred.
        //         </p>-->
        //     `,
        confirmButtonColor: "#059669"
      });

      await getOrderHistory();
      goTo("Transactions");

    } catch (error) {
      console.error("Order submission error:", error);

      Swal.fire({
        icon: "error",
        title: "Order failed",
        text: error.response?.data?.message ||
          error.message ||
          "Unable to submit your order."
      });
    } finally {
      setOrderLoading(false);
    }
  };
  const submitDeposit = async () => {
    try {
      if (!createdSellOrder?._id) {
        throw new Error("No sell order found.");
      }

      if (!txId.trim()) {
        throw new Error("Please enter your transaction ID.");
      }

      setDepositLoading(true);

      const response = await axios.post(
        `${backendUrl}/deposit/create`,
        {
          orderId: createdSellOrder._id,
          txId: txId.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("authToken")}`
          }
        }
      );

      const result = response.data;

      if (!result.status) {
        throw new Error(result.message || "Deposit submission failed.");
      }

      await Swal.fire({
        icon: "success",
        title: "Transaction ID submitted!",
        text: "Your deposit record has been created and is awaiting simulated verification."
      });

      setCreatedSellOrder(null);
      setTxId("");

      // Refresh deposit history here if your app already has that function.

    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Submission failed",
        text: error.response?.data?.message || error.message
      });
    } finally {
      setDepositLoading(false);
    }
  };


  const renderOrderPreview = () => {
    // EDITABLE PROCESSING FEE
    const processingFeeRate = 0.03; // 3%

    const selectedMarket = markets.find(
      (coin) => coin.symbol === `${selectedCoin}USDT`
    );

    const selectedCoinUsd = selectedMarket
      ? Number(selectedMarket.lastPrice)
      : selectedCoin === "USDT"
        ? 1
        : 0;

    const selectedCoinNgn = exchangeRate
      ? selectedCoinUsd * exchangeRate
      : 0;

    const coinAmount = Number(tradeAmount) || 0;
    const estimatedAmount = coinAmount * selectedCoinNgn;

    // Processing fee calculation
    const processingFee = estimatedAmount * processingFeeRate;

    // Buy adds fee; Sell deducts fee
    const finalAmount = tradeType === "buy"
      ? estimatedAmount + processingFee
      : estimatedAmount - processingFee;

    const hasValidRate =
      selectedCoinUsd > 0 &&
      selectedCoinNgn > 0 &&
      exchangeRate > 0;

    return (
      <section className={pageClass}>
        <div className="mx-auto max-w-3xl">

          <button
            onClick={() => goTo("Buy / Sell")}
            className="mb-6 text-sm font-semibold text-[#34834e] hover:underline"
          >
            ← Back to Buy / Sell
          </button>

          <div className="rounded-2xl border border-[#e7ece8] bg-white p-6 sm:p-8">

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#edf8ef] text-[#34834e]">
              <ArrowLeftRight size={24} />
            </div>

            <h1 className="mt-5 text-2xl font-bold">
              Review your order
            </h1>

            <p className="mt-2 text-sm text-[#829087]">
              Check the details of your proposed trade.
            </p>

            {/* Coin details */}
            <div className="mt-7 rounded-xl bg-[#f5f9f5] p-5">
              <p className="text-sm text-[#64786a]">
                {tradeType === "buy"
                  ? "You are buying"
                  : "You are selling"}
              </p>

              <p className="mt-2 text-2xl font-bold">
                {selectedCoin}
              </p>

              <p className="mt-1 text-sm text-[#64786a]">
                Coin amount:{" "}
                {coinAmount.toLocaleString("en-US", {
                  maximumFractionDigits: 8,
                })}{" "}
                {selectedCoin}
              </p>
            </div>

            {/* Order summary */}
            <div className="mt-6 space-y-4">

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#829087]">
                  Order type
                </span>

                <span className="font-semibold capitalize">
                  {tradeType}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#829087]">
                  Order amount
                </span>

                <span className="font-semibold">
                  {hasValidRate
                    ? formatNaira(estimatedAmount)
                    : "Rate unavailable"}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#829087]">
                  Processing fee ({processingFeeRate * 100}%)
                </span>

                <span className="font-semibold">
                  {hasValidRate
                    ? `${tradeType === "buy" ? "+" : "-"}${formatNaira(processingFee)}`
                    : "Unavailable"}
                </span>
              </div>

              <div className="flex justify-between gap-4 border-t border-[#e7ece8] pt-4 text-sm">
                <span className="font-bold">
                  {tradeType === "buy"
                    ? "Total amount to pay"
                    : "Net amount to receive"}
                </span>

                <span className="font-bold text-[#34834e]">
                  {hasValidRate
                    ? formatNaira(finalAmount)
                    : "Unavailable"}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#829087]">
                  NGN market rate (estimate)
                </span>

                <span className="font-semibold text-right">
                  {hasValidRate
                    ? `₦${selectedCoinNgn.toLocaleString("en-NG", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })} / ${selectedCoin}`
                    : "Unavailable"}
                </span>
              </div>

              <div className="flex justify-between gap-4 text-sm">
                <span className="text-[#829087]">
                  USD market price
                </span>

                <span className="font-semibold">
                  {selectedCoinUsd > 0
                    ? `$${selectedCoinUsd.toLocaleString("en-US", {
                      maximumFractionDigits: 8
                    })}`
                    : "Unavailable"}
                </span>
              </div>
            </div>

            {/* Notice */}
            {/* <div className="mt-6 flex items-start gap-2 rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
              <Info size={17} className="mt-0.5 shrink-0" />

               <p>
                This is a demonstration preview. Market prices
                and estimated fees may change before an order
                is submitted. No payment or cryptocurrency
                transfer has occurred.
              </p> 
            </div> */}

            {/* Confirmation button */}

            <button
              onClick={submitOrder}
              disabled={
                coinAmount <= 0 ||
                !hasValidRate ||
                finalAmount <= 0 ||
                orderLoading
              }
              className="mt-6 w-full rounded-xl bg-[#153c2a] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#20583d] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {orderLoading
                ? "Submitting order..."
                : "Submit order"}
            </button>
            {createdSellOrder && (
              <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h3 className="text-lg font-semibold">
                  Submit Transaction ID
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Sell order: {createdSellOrder.reference}
                </p>

                <input
                  type="text"
                  value={txId}
                  onChange={(e) => setTxId(e.target.value)}
                  placeholder="Enter your transaction ID"
                  className="mt-4 w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-green-600"
                />

                <button
                  type="button"
                  onClick={submitDeposit}
                  disabled={depositLoading}
                  className="mt-4 w-full rounded-xl bg-green-700 px-5 py-3 font-medium text-white disabled:opacity-50"
                >
                  {depositLoading ? "Submitting..." : "Submit Transaction ID"}
                </button>
              </div>
            )}

          </div>
        </div>
      </section>
    );
  };



  return (
    <div className="min-h-screen bg-[#f6f8f6] text-[#17251e]">
      {menuOpen && (
        <button
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close navigation overlay"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[250px] flex-col bg-[#102b20] px-5 py-7 text-white transition-transform duration-300 ${menuOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0`}
      >
        <div className="mb-10 flex items-center gap-3 px-2">
          <CircleDollarSign
            size={28}
            className="text-[#a4f2b7]"
          />
          <img src={Logo} alt="TMRX Global" className="w-[90px]" />

          <button
            onClick={() => setMenuOpen(false)}
            className="ml-auto rounded-lg p-2 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-[#93a99c]">
          MENU
        </p>

        <nav className="space-y-2">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              onClick={() => goTo(label)}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${activePage === label
                ? "bg-[#a4f2b7] font-semibold text-[#102b20]"
                : "text-[#c0d0c5] hover:bg-white/10 hover:text-white"
                }`}
            >
              <Icon size={19} />
              <span>{label}</span>
              {activePage === label && (
                <ChevronRight size={16} className="ml-auto" />
              )}
            </button>
          ))}
        </nav>

        <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#315a43] text-sm font-bold text-[#c9f8d3]">
            {userData?.fullname
              ? userData.fullname.charAt(0).toUpperCase()
              : "TMRX"}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {userData?.fullname || "Account Name"}
            </p>
            <p className="mt-1 truncate text-xs text-[#a6b8ad]">
              {userData?.email || "Account Email"}
            </p>
          </div>

          {user != null && (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg p-2 text-[#a6b8ad] hover:bg-white/10 hover:text-white"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={17} />
            </button>
          )}
        </div>
      </aside>

      <main className="min-h-screen lg:ml-[250px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#e7ece8] bg-white px-4 sm:px-7 lg:px-9">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg border border-[#e6ece7] p-2.5 hover:bg-gray-50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="text-[#829087]">Pages</span>
              <span className="text-[#c1c9c3]">/</span>
              <span className="font-semibold">{activePage}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {loading ? (
              <span className="text-sm text-[#829087]">
                Loading account…
              </span>
            ) : user == null ? (
              <>
                <button
                  onClick={() => switchAuth("Login")}
                  className="rounded-xl border border-[#e6ece7] px-4 py-2.5 text-sm hover:bg-gray-50"
                >
                  <LogIn size={16} className="mr-2 inline" />
                  Login
                </button>
                <button
                  onClick={() => switchAuth("Register")}
                  className="rounded-xl bg-[#153c2a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#245b3b]"
                >
                  Register
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => goTo("Transactions")}
                  className="relative rounded-xl border border-[#e6ece7] p-2.5 hover:bg-gray-50"
                  aria-label="View transaction updates"
                >
                  <Bell size={19} />
                  <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#42b96a]" />
                </button>

                <button
                  onClick={() => {
                    setSettingsTab("Profile");
                    goTo("Settings");
                  }}
                  className="flex items-center gap-2 rounded-xl border border-[#e6ece7] px-3 py-2.5 text-sm hover:bg-gray-50"
                >
                  <UserRound size={18} />
                  <span className="hidden sm:inline">Account</span>
                </button>
              </>
            )}
          </div>
        </header>

        {activePage === "Dashboard" && renderDashboard()}

        {activePage === "Buy / Sell" && (
          <section className={pageClass}>
            <div className="mb-7">
              <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#378a56]">
                TRADE CENTER
              </p>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Buy & Sell Crypto
              </h1>
              <p className="mt-2 text-sm text-[#829087]">
                Choose an asset and calculate your estimated trade.
              </p>
            </div>
            {renderTradeForm()}
          </section>
        )}

        {activePage === "Wallet" && renderWallet()}
        {activePage === "Transactions" && renderTransactions()}
        {activePage === "Settings" && renderSettings()}
        {activePage === "Order Preview" && renderOrderPreview()}

        <footer className="px-4 pb-8 text-center text-xs text-[#98a39b]">
          TMRX Global ·  All Rights Reserved · {new Date().getFullYear()}
        </footer>
      </main>

      {/* Authentication dialogs */}
      {auth !== "" && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-md rounded-2xl border border-[#e7ece8] bg-white p-6 shadow-2xl sm:p-7">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf8ef] text-[#34834e]">
                  {auth.includes("Password") ? (
                    <Key size={21} />
                  ) : auth.includes("Verify") ? (
                    <ShieldCheck size={21} />
                  ) : auth === "Register" ? (
                    <UserRound size={21} />
                  ) : (
                    <LogIn size={21} />
                  )}
                </div>

                <h2 className="text-xl font-bold text-[#17251e]">
                  {auth === "Login"
                    ? "Welcome back"
                    : auth === "Register"
                      ? "Create your account"
                      : auth === "Forgot Password"
                        ? "Forgot password?"
                        : auth === "Verify Email"
                          ? "Verify your email"
                          : auth === "Verify Reset Code"
                            ? "Verify reset code"
                            : "Create a new password"}
                </h2>

                <p className="mt-1 text-sm leading-5 text-[#829087]">
                  {auth === "Login"
                    ? "Sign in to continue to TMRX Global."
                    : auth === "Register"
                      ? "Enter your details to get started."
                      : auth === "Forgot Password"
                        ? "We'll email you a code if an account matches."
                        : auth === "Verify Email"
                          ? `Enter the code sent to ${authEmail}.`
                          : auth === "Verify Reset Code"
                            ? `Enter the password-reset code sent to ${authEmail}.`
                            : "Choose a strong password you have not used before."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeAuth}
                className="rounded-lg p-2 text-[#64786a] hover:bg-gray-100"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            {authError && (
              <div
                role="alert"
                className="mb-4 flex gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700"
              >
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {authSuccess && (
              <div
                role="status"
                className="mb-4 flex gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-800"
              >
                <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                <span>{authSuccess}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {auth === "Login" && (
                <>
                  <div>
                    <label
                      htmlFor="login-email"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Email address
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Mail size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="login-email"
                        type="email"
                        autoComplete="email"
                        value={loginData.email}
                        onChange={(event) =>
                          setLoginData({
                            ...loginData,
                            email: event.target.value,
                          })
                        }
                        placeholder="you@example.com"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="login-password"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Password
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Key size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="login-password"
                        type="password"
                        autoComplete="current-password"
                        value={loginData.password}
                        onChange={(event) =>
                          setLoginData({
                            ...loginData,
                            password: event.target.value,
                          })
                        }
                        placeholder="Enter your password"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthEmail(loginData.email);
                        switchAuth("Forgot Password");
                      }}
                      className="text-sm font-semibold text-[#34834e] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#153c2a] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#245b3b] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {authLoading ? "Please wait…" : "Login"}
                  </button>

                  <p className="text-center text-sm text-[#64786a]">
                    New to TMRX Global?{" "}
                    <button
                      type="button"
                      onClick={() => switchAuth("Register")}
                      className="font-bold text-[#34834e] hover:underline"
                    >
                      Create an account
                    </button>
                  </p>
                </>
              )}

              {auth === "Register" && (
                <>
                  <div>
                    <label
                      htmlFor="register-fullname"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Full name
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <UserRound size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="register-fullname"
                        autoComplete="name"
                        value={registerData.fullname}
                        onChange={(event) =>
                          setRegisterData({
                            ...registerData,
                            fullname: event.target.value,
                          })
                        }
                        placeholder="Your full name"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="register-email"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Email address
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Mail size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="register-email"
                        type="email"
                        autoComplete="email"
                        value={registerData.email}
                        onChange={(event) =>
                          setRegisterData({
                            ...registerData,
                            email: event.target.value,
                          })
                        }
                        placeholder="you@example.com"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="register-phone"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Phone number
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Phone size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="register-phone"
                        type="tel"
                        autoComplete="tel"
                        value={registerData.phone}
                        onChange={(event) =>
                          setRegisterData({
                            ...registerData,
                            phone: event.target.value,
                          })
                        }
                        placeholder="Phone number"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="register-password"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Password
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Key size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="register-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        value={registerData.password}
                        onChange={(event) =>
                          setRegisterData({
                            ...registerData,
                            password: event.target.value,
                          })
                        }
                        placeholder="At least 8 characters"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#153c2a] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#245b3b] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {authLoading ? "Creating account…" : "Create account"}
                  </button>

                  <p className="text-center text-sm text-[#64786a]">
                    Already registered?{" "}
                    <button
                      type="button"
                      onClick={() => switchAuth("Login")}
                      className="font-bold text-[#34834e] hover:underline"
                    >
                      Log in
                    </button>
                  </p>
                </>
              )}

              {auth === "Forgot Password" && (
                <>
                  <div>
                    <label
                      htmlFor="forgot-email"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Email address
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Mail size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="forgot-email"
                        type="email"
                        autoComplete="email"
                        value={authEmail}
                        onChange={(event) => setAuthEmail(event.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#153c2a] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#245b3b] disabled:opacity-60"
                  >
                    {authLoading ? "Sending code…" : "Send verification code"}
                  </button>

                  <button
                    type="button"
                    onClick={() => switchAuth("Login")}
                    className="w-full py-2 text-sm font-semibold text-[#34834e] hover:underline"
                  >
                    Back to login
                  </button>
                </>
              )}

              {(auth === "Verify Email" ||
                auth === "Verify Reset Code") && (
                  <>
                    <div>
                      <label
                        htmlFor="verification-code"
                        className="mb-2 block text-sm font-semibold"
                      >
                        Verification code
                      </label>
                      <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                        <ShieldCheck
                          size={18}
                          className="shrink-0 text-[#64786a]"
                        />
                        <input
                          id="verification-code"
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          value={resetCode}
                          onChange={(event) =>
                            setResetCode(
                              event.target.value.replace(/\D/g, "").slice(0, 8)
                            )
                          }
                          placeholder="Enter code from email"
                          className="w-full px-3 py-3.5 text-sm tracking-[0.2em] outline-none"
                          required
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full rounded-xl bg-[#153c2a] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#245b3b] disabled:opacity-60"
                    >
                      {authLoading
                        ? "Verifying…"
                        : auth === "Verify Email"
                          ? "Verify email"
                          : "Verify code"}
                    </button>

                    <button
                      type="button"
                      disabled={authLoading}
                      onClick={handleResendCode}
                      className="w-full py-2 text-sm font-semibold text-[#34834e] hover:underline disabled:opacity-60"
                    >
                      Resend code
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        switchAuth(
                          auth === "Verify Email"
                            ? "Register"
                            : "Forgot Password"
                        )
                      }
                      className="w-full text-sm text-[#829087] hover:underline"
                    >
                      Use a different email
                    </button>
                  </>
                )}

              {auth === "Reset Password" && (
                <>
                  <div>
                    <label
                      htmlFor="new-password"
                      className="mb-2 block text-sm font-semibold"
                    >
                      New password
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Key size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="new-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        value={newPassword}
                        onChange={(event) =>
                          setNewPassword(event.target.value)
                        }
                        placeholder="At least 8 characters"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="mb-2 block text-sm font-semibold"
                    >
                      Confirm new password
                    </label>
                    <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                      <Key size={18} className="shrink-0 text-[#64786a]" />
                      <input
                        id="confirm-password"
                        type="password"
                        autoComplete="new-password"
                        minLength={8}
                        value={confirmPassword}
                        onChange={(event) =>
                          setConfirmPassword(event.target.value)
                        }
                        placeholder="Re-enter your new password"
                        className="w-full px-3 py-3.5 text-sm outline-none"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="w-full rounded-xl bg-[#153c2a] px-4 py-3.5 text-sm font-bold text-white hover:bg-[#245b3b] disabled:opacity-60"
                  >
                    {authLoading ? "Resetting password…" : "Reset password"}
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      )}

      {/* Add funds / Withdraw dialog */}
      {walletAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-7">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">{walletAction}</h2>
                <p className="mt-1 text-sm text-[#829087]">
                  NGN wallet
                </p>
              </div>

              <button
                onClick={closeWalletAction}
                className="rounded-lg p-2 text-[#64786a] hover:bg-gray-100"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleWalletAction} className="mt-6">
              <label
                htmlFor="wallet-action-amount"
                className="mb-2 block text-sm font-semibold"
              >
                Amount in naira
              </label>

              <div className="flex items-center rounded-xl border border-[#dfe7e1] px-4 focus-within:border-[#34834e]">
                <span className="text-sm font-semibold text-[#64786a]">
                  ₦
                </span>
                <input
                  id="wallet-action-amount"
                  type="number"
                  min="1"
                  step="any"
                  value={actionAmount}
                  onChange={(event) => {
                    setActionAmount(event.target.value);
                    setActionMessage("");
                  }}
                  placeholder="0.00"
                  className="w-full px-3 py-3.5 text-sm outline-none"
                  required
                />
              </div>

              {/* <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                <Info size={17} className="mt-0.5 shrink-0" />
                This form is a UI preview only. No payment, bank transfer,
                or withdrawal will be initiated.
              </div> */}

              {actionMessage && (
                <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm leading-5 text-blue-800">
                  {actionMessage}
                </p>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={closeWalletAction}
                  className="flex-1 rounded-xl border border-[#dfe7e1] px-4 py-3 text-sm font-semibold hover:bg-gray-50"
                >
                  Close
                </button>
                {walletAction === "Add Funds" && (
                  <PaystackCheckout
                    email={userData.email}
                    userId={user}
                    amountInNaira={actionAmount}
                    onSuccessCallback={verifyPayment}
                  />
                )}
                {walletAction == "Withdraw" && <button className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white transition hover:bg-emerald-700">Withdraw NGN {actionAmount.toLocaleString()}</button>}

              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
