import React from "react";
import { Card, CardContent } from "../components/ui/card";
import { PageHeader, useTheme } from "../components/PageHeader";
import { securityStack } from "../mock";
import { Toaster } from "sonner";

export default function SecurityPage() {
  const { isLight, toggleTheme } = useTheme();

  return (
    <>
      <PageHeader onToggleTheme={toggleTheme} isLight={isLight} />
      <div className="dark-container">
        <div className="section" id="security">
          <div className="text-3xl font-semibold mb-6">Security Features</div>
          <div className="grid md:grid-cols-2 gap-6">
            {securityStack.map((feature, i) => (
              <Card key={i} className="hover-card">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="text-4xl">{feature.icon}</div>
                    <div className="flex-1">
                      <div className="text-xl font-semibold mb-2">{feature.title}</div>
                      <div className="text-white/70 text-sm">{feature.description}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <Toaster richColors theme={isLight ? 'light' : 'dark'} />
    </>
  );
}