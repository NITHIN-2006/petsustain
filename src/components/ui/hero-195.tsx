import * as React from "react"
import { motion } from "framer-motion"
import { cn } from "./utils"
import { Button } from "./button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card"
import { Input } from "./input"
import { Label } from "./label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs"
import { PawPrint } from 'lucide-react'
import { useState } from 'react'

interface Hero195Props {
  onStartDonating?: () => void;
  onRiderClick?: () => void;
}

export function Hero195({ onStartDonating, onRiderClick }: Hero195Props) {

  return (
    <section
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900"
      role="main"
      aria-labelledby="hero-heading"
      style={{
        backgroundImage: "url('https://cdn.builder.io/api/v1/image/assets%2F655c00a7d8f749af960820d58d0c6759%2F7f4057df2370444cb166f7fc4b77a942')",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        backgroundSize: 'cover',
      }}
    >

      <div className="max-w-6xl mx-auto text-center relative z-10 px-6 sm:px-6 lg:px-8">
        {/* Minimal Hero Content */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <Card className="bg-white border-[0.8px] border-[rgba(0,0,0,0.06)] shadow-sm rounded-3xl">
            <CardHeader className="flex items-center gap-3 p-4">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <PawPrint className="h-5 w-5 text-primary" />
              </div>
              <div className="text-left">
                <CardTitle className="text-lg md:text-xl">Rescue Food, Save Lives</CardTitle>
                <CardDescription className="text-sm text-muted-foreground">PET SUSTAIN</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-0 p-6">
              <p className="text-sm text-muted-foreground max-w-xl">
                Connect excess food from donors to pet shelters and energy plants. Every meal rescued is a step towards sustainability.
              </p>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Button
                  size="md"
                  className="w-full text-sm px-4 py-2 hover:translate-y-0.5 transition-transform"
                  onClick={onStartDonating}
                  aria-describedby="donate-description"
                >
                  Start Donating
                </Button>
                <Button
                  size="md"
                  variant="outline"
                  className="w-full text-sm px-4 py-2"
                  onClick={onRiderClick}
                  aria-describedby="rider-description"
                >
                  I'm a Rider
                </Button>
              </div>


              <div className="sr-only">
                <div id="donate-description">Begin your journey to donate excess food and help feed pets</div>
                <div id="rider-description">Join our network of delivery riders to transport food donations</div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

      </div>
    </section>
  )
}
