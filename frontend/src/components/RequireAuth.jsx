import React from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";

export const RequireAuth = ({ children, compact = false }) => {
  let me = null;
  try { me = JSON.parse(localStorage.getItem('qp_user')||'null'); } catch { me = null; }
  if (me) return children;
  return (
    <Card>
      <CardContent className={compact ? "p-4" : "p-6"}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="text-lg font-semibold">Sign in required</div>
            <div className="text-white/70 text-sm">Please sign in to access this section.</div>
          </div>
          <div className="flex gap-2">
            <Button className="btn-primary" onClick={() => {
              const el = document.querySelector('#auth');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
              else window.location.href = '/';
            }}>Go to Sign in</Button>
            <Button className="btn-secondary" onClick={() => window.location.href = '/profile'}>Open Profile</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
