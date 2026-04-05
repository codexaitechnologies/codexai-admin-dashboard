import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../components/ui/card";
import { Code2, Mail, ArrowRight } from "lucide-react";
import { confirmEmail } from "../../lib/api/auth";
import { logger } from "../../lib/utils/logger";

interface LocationState {
  email?: string;
}

export function ConfirmEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState;
  
  const [email, setEmail] = useState(state?.email || "");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!email || !confirmationCode) {
        throw new Error("Please enter both email and confirmation code");
      }

      logger.info("Confirming email:", email);
      await confirmEmail({
        email,
        confirmationCode,
      });

      setSuccess(true);
      logger.info("Email confirmed successfully");
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        navigate("/login", { state: { email } });
      }, 2000);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to confirm email";
      setError(errorMessage);
      logger.error("Email confirmation error:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="bg-gray-900 border-gray-800">
            <CardContent className="pt-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                <ArrowRight className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-2">Email Verified!</h2>
                <p className="text-gray-400">
                  Your email has been successfully verified. Redirecting to login...
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl">
              <Code2 className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">CodeXAI Admin</h1>
          <p className="text-gray-400">Teaching Platform Dashboard</p>
        </div>

        <Card className="bg-gray-900 border-gray-800">
          <CardHeader>
            <CardTitle className="text-white">Verify Your Email</CardTitle>
            <CardDescription className="text-gray-400">
              Enter the confirmation code sent to your email
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-gray-200">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white placeholder:text-gray-500"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="code" className="text-gray-200">Confirmation Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={confirmationCode}
                  onChange={(e) => setConfirmationCode(e.target.value.toUpperCase())}
                  className="bg-gray-800 border-gray-700 text-white placeholder:text-gray-500 text-center tracking-widest"
                  maxLength={6}
                  required
                />
                <p className="text-xs text-gray-500">
                  Check your email for the confirmation code
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50"
              >
                {loading ? "Verifying..." : "Verify Email"}
              </Button>
              <p className="text-sm text-gray-400 text-center">
                Already have a verified account?{" "}
                <Link to="/login" className="text-blue-500 hover:text-blue-400">
                  Sign In
                </Link>
              </p>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
