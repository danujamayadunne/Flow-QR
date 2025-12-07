"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import {
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu"

export function ModeToggle() {
    const { theme, setTheme } = useTheme()

    const toggleTheme = () => {
        setTheme(theme === "light" ? "dark" : "light")
    }

    return (
        <DropdownMenuItem onClick={toggleTheme}>
            {theme === "light" ? (
                <>
                    <Moon className="h-4 w-4" />
                    Dark Mode
                </>
            ) : (
                <>
                    <Sun className="h-4 w-4" />
                    Light Mode
                </>
            )}
        </DropdownMenuItem>
    )
}