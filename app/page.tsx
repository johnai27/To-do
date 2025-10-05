"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Plus, Search, CheckCircle2, Circle, Pencil, Trash2, X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"

type Category = "Trabajo" | "Estudio" | "Personal" | "Urgente" | "Todas"
type FilterStatus = "todas" | "completadas" | "pendientes"

interface Task {
  id: string
  text: string
  completed: boolean
  category: Exclude<Category, "Todas">
  createdAt: number
}

const CATEGORIES: Category[] = ["Todas", "Trabajo", "Estudio", "Personal", "Urgente"]

const CATEGORY_COLORS: Record<Exclude<Category, "Todas">, string> = {
  Trabajo: "bg-[#ff2e5f]/20 text-[#ff2e5f] border-[#ff2e5f]/40",
  Estudio: "bg-[#ffd452]/20 text-[#ffd452] border-[#ffd452]/40",
  Personal: "bg-[#faeeca]/20 text-[#faeeca] border-[#faeeca]/40",
  Urgente: "bg-[#ff2e5f]/30 text-[#ff6b8f] border-[#ff2e5f]/50",
}

export default function TodoApp() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [newTaskText, setNewTaskText] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<Category>("Todas")
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("todas")
  const [searchQuery, setSearchQuery] = useState("")
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [editingText, setEditingText] = useState("")

  // Load tasks from localStorage on mount
  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks")
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks))
    }
  }, [])

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks))
  }, [tasks])

  const addTask = () => {
    if (!newTaskText.trim()) return

    const newTask: Task = {
      id: Date.now().toString(),
      text: newTaskText,
      completed: false,
      category: selectedCategory === "Todas" ? "Personal" : selectedCategory,
      createdAt: Date.now(),
    }

    setTasks([newTask, ...tasks])
    setNewTaskText("")
  }

  const toggleTask = (id: string) => {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)))
  }

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((task) => task.id !== id))
  }

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id)
    setEditingText(task.text)
  }

  const saveEdit = () => {
    if (!editingText.trim()) return

    setTasks(tasks.map((task) => (task.id === editingTaskId ? { ...task, text: editingText } : task)))
    setEditingTaskId(null)
    setEditingText("")
  }

  const cancelEdit = () => {
    setEditingTaskId(null)
    setEditingText("")
  }

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesCategory = selectedCategory === "Todas" || task.category === selectedCategory
    const matchesStatus =
      filterStatus === "todas" ||
      (filterStatus === "completadas" && task.completed) ||
      (filterStatus === "pendientes" && !task.completed)
    const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesCategory && matchesStatus && matchesSearch
  })

  const pendingCount = tasks.filter((task) => !task.completed).length

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.header
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 100 }}
          className="mb-8"
        >
          <h1 className="text-5xl font-bold text-foreground mb-2 text-balance">Mi Lista de Tareas</h1>
          <motion.p
            className="text-muted-foreground text-lg"
            key={pendingCount}
            initial={{ scale: 1.2, color: "#f5a489" }}
            animate={{ scale: 1, color: "#a76378" }}
            transition={{ duration: 0.3 }}
          >
            {pendingCount} {pendingCount === 1 ? "tarea pendiente" : "tareas pendientes"}
          </motion.p>
        </motion.header>

        {/* Category Filter */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 100 }}
          className="mb-6 flex flex-wrap gap-2"
        >
          {CATEGORIES.map((category, index) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="transition-all"
              >
                {category}
              </Button>
            </motion.div>
          ))}
        </motion.div>

        {/* Add Task Form */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
          whileHover={{ scale: 1.01 }}
          className="mb-6 bg-card rounded-xl p-6 border border-border shadow-sm"
        >
          <div className="flex gap-3">
            <Input
              type="text"
              placeholder="Agregar nueva tarea..."
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTask()}
              className="flex-1 bg-background border-border text-foreground placeholder:text-muted-foreground"
            />
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Button onClick={addTask} size="icon" className="shrink-0">
                <Plus className="h-5 w-5" />
              </Button>
            </motion.div>
          </div>
        </motion.div>

        {/* Search and Filters */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
          className="mb-6 flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar tareas..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex gap-2">
            {(["todas", "pendientes", "completadas"] as FilterStatus[]).map((status) => (
              <motion.div key={status} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  variant={filterStatus === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilterStatus(status)}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Tasks List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTasks.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center py-12 text-muted-foreground"
              >
                <motion.p
                  className="text-lg"
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
                >
                  No hay tareas para mostrar
                </motion.p>
              </motion.div>
            ) : (
              filteredTasks.map((task, index) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, x: -50, scale: 0.9 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 100, scale: 0.8 }}
                  transition={{
                    delay: index * 0.05,
                    type: "spring",
                    stiffness: 100,
                    damping: 15,
                  }}
                  layout
                  whileHover={{ scale: 1.02, y: -2 }}
                  className="bg-card rounded-xl p-4 border border-border hover:border-primary/50 transition-colors shadow-sm hover:shadow-md"
                >
                  <div className="flex items-start gap-3">
                    <motion.button
                      onClick={() => toggleTask(task.id)}
                      className="mt-0.5 text-muted-foreground hover:text-primary transition-colors"
                      whileHover={{ scale: 1.2, rotate: 360 }}
                      whileTap={{ scale: 0.9 }}
                      transition={{ duration: 0.3 }}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="h-6 w-6 text-accent" />
                      ) : (
                        <Circle className="h-6 w-6" />
                      )}
                    </motion.button>

                    <div className="flex-1 min-w-0">
                      {editingTaskId === task.id ? (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex gap-2 mb-2"
                        >
                          <Input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") saveEdit()
                              if (e.key === "Escape") cancelEdit()
                            }}
                            className="flex-1 bg-background border-border text-foreground"
                            autoFocus
                          />
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button size="icon" variant="default" onClick={saveEdit}>
                              <Check className="h-4 w-4" />
                            </Button>
                          </motion.div>
                          <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                            <Button size="icon" variant="outline" onClick={cancelEdit}>
                              <X className="h-4 w-4" />
                            </Button>
                          </motion.div>
                        </motion.div>
                      ) : (
                        <motion.p
                          layout
                          className={`text-foreground mb-2 ${
                            task.completed ? "line-through text-muted-foreground" : ""
                          }`}
                          animate={task.completed ? { opacity: 0.6 } : { opacity: 1 }}
                        >
                          {task.text}
                        </motion.p>
                      )}

                      <motion.div whileHover={{ scale: 1.05 }} className="inline-block">
                        <Badge variant="outline" className={`${CATEGORY_COLORS[task.category]} border`}>
                          {task.category}
                        </Badge>
                      </motion.div>
                    </div>

                    <div className="flex gap-1">
                      <motion.div whileHover={{ scale: 1.2, rotate: 15 }} whileTap={{ scale: 0.9 }}>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => startEditing(task)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.2, rotate: -15 }} whileTap={{ scale: 0.9 }}>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => deleteTask(task.id)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center text-muted-foreground text-sm"
        >
          <motion.p
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 3, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
          >
            Creado por JhonDev 2025
          </motion.p>
        </motion.footer>
      </div>
    </div>
  )
}
