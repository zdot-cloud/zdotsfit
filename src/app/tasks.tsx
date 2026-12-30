import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useTranslation } from 'react-i18next';
import {
  Check,
  Clock,
  Plus,
  Repeat,
  Trash2,
  X,
} from 'lucide-react-native';
import { AmbientBackdrop } from '@/components/AmbientBackdrop';
import { GlassCard } from '@/components/GlassCard';
import { useFitnessStore } from '@/store/useFitnessStore';
import { useTheme } from '@/theme/ThemeContext';
import { RADIUS } from '@/theme/tokens';
import type { TaskCategory, TaskPriority } from '@/types/fitness';
import { getDateKey, isTaskCompletedOnDate } from '@/utils/fitnessMath';

const CATEGORIES: ('all' | TaskCategory)[] = [
  'all',
  'workout',
  'nutrition',
  'hydration',
  'recovery',
  'personal',
];

const PRIORITIES: TaskPriority[] = ['high', 'medium', 'low'];

export default function TaskManagerScreen() {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const tasks = useFitnessStore((s) => s.tasks);
  const addTask = useFitnessStore((s) => s.addTask);
  const toggleTask = useFitnessStore((s) => s.toggleTask);
  const deleteTask = useFitnessStore((s) => s.deleteTask);

  const [selectedCat, setSelectedCat] = useState<'all' | TaskCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);

  // Add Task Form State
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [category, setCategory] = useState<TaskCategory>('workout');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [recurringDaily, setRecurringDaily] = useState(true);

  const today = getDateKey();

  const filteredTasks = useMemo(() => {
    const base =
      selectedCat === 'all'
        ? tasks
        : tasks.filter((item) => item.category === selectedCat);
    const priorityRank: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };
    return [...base].sort((a, b) => {
      const aDone = isTaskCompletedOnDate(a, today) ? 1 : 0;
      const bDone = isTaskCompletedOnDate(b, today) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return priorityRank[a.priority] - priorityRank[b.priority];
    });
  }, [tasks, selectedCat, today]);

  const doneCount = useMemo(
    () => tasks.filter((item) => isTaskCompletedOnDate(item, today)).length,
    [tasks, today]
  );

  const pct = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : 0;

  const getPriorityColor = (p: TaskPriority) => {
    if (p === 'high') return theme.rose;
    if (p === 'medium') return theme.amber;
    return theme.emerald;
  };

  const handleToggle = (id: string) => {
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    toggleTask(id, today);
  };

  const handleCreate = () => {
    if (!title.trim()) return;
    if (Platform.OS !== 'web') {
      void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    addTask({
      title,
      notes,
      category,
      priority,
      dueTime,
      recurringDaily,
    });
    setTitle('');
    setNotes('');
    setDueTime('');
    setCategory('workout');
    setPriority('medium');
    setRecurringDaily(true);
    setModalOpen(false);
  };

  return (
    <AmbientBackdrop orbKey="home">
      <View style={styles.root}>
        {/* Pinned Header */}
        <View
          style={[
            styles.topBar,
            {
              paddingTop: insets.top + 12,
              backgroundColor: theme.bg,
              borderBottomColor: theme.border,
            },
          ]}
        >
          <View>
            <Text style={[styles.eyebrow, { color: theme.textMuted }]}>
              {t('tasks.eyebrow')}
            </Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>
              {t('tasks.title')}
            </Text>
          </View>
          <View style={styles.topActions}>
            <Pressable
              onPress={() => setModalOpen(true)}
              style={[styles.addBtn, { backgroundColor: theme.accent }]}
            >
              <Plus size={16} color="#FFFFFF" />
              <Text style={styles.addBtnText}>{t('tasks.addTask')}</Text>
            </Pressable>
            <Pressable
              onPress={() => router.back()}
              style={[
                styles.closeBtn,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <X size={18} color={theme.textSecondary} />
            </Pressable>
          </View>
        </View>

        <ScrollView
          style={styles.flex}
          nestedScrollEnabled
          overScrollMode="never"
          bounces={false}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: 14, paddingBottom: insets.bottom + 40 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Daily Completion Progress Glass Card */}
          <GlassCard elevated style={styles.sectionGap}>
            <View style={styles.progressTop}>
              <Text style={[styles.progressBig, { color: theme.textPrimary }]}>
                {doneCount} / {tasks.length}
              </Text>
              <Text style={[styles.progressPct, { color: theme.accent }]}>
                {pct}%
              </Text>
            </View>
            <Text style={[styles.progressSub, { color: theme.textMuted }]}>
              {t('tasks.completedCount')}
            </Text>
            <View style={[styles.track, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${pct}%`, backgroundColor: theme.accent },
                ]}
              />
            </View>
          </GlassCard>

          {/* Category Filter Chips */}
          <ScrollView
            horizontal
            nestedScrollEnabled
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat;
              const label =
                cat === 'all' ? t('tasks.all') : t(`tasks.categories.${cat}`);
              return (
                <Pressable
                  key={cat}
                  onPress={() => setSelectedCat(cat)}
                  style={[
                    styles.filterPill,
                    {
                      backgroundColor: active ? theme.accentSoft : theme.surface,
                      borderColor: active ? theme.accentBorder : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      { color: active ? theme.textPrimary : theme.textSecondary },
                    ]}
                  >
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Task List */}
          {filteredTasks.length === 0 ? (
            <GlassCard>
              <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                {t('tasks.empty')}
              </Text>
            </GlassCard>
          ) : (
            <GlassCard contentStyle={{ paddingVertical: 6, paddingHorizontal: 14 }}>
              {filteredTasks.map((task, idx) => {
                const done = isTaskCompletedOnDate(task, today);
                const pColor = getPriorityColor(task.priority);
                return (
                  <View
                    key={task.id}
                    style={[
                      styles.taskRow,
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: theme.border,
                      },
                    ]}
                  >
                    <Pressable
                      onPress={() => handleToggle(task.id)}
                      style={[
                        styles.checkBox,
                        {
                          backgroundColor: done ? theme.emerald : 'transparent',
                          borderColor: done ? theme.emerald : theme.borderStrong,
                        },
                      ]}
                    >
                      {done ? <Check size={14} color="#000000" strokeWidth={2.8} /> : null}
                    </Pressable>

                    <Pressable
                      onPress={() => handleToggle(task.id)}
                      style={styles.taskBody}
                    >
                      <Text
                        style={[
                          styles.taskTitle,
                          {
                            color: done ? theme.textMuted : theme.textPrimary,
                            textDecorationLine: done ? 'line-through' : 'none',
                          },
                        ]}
                      >
                        {task.title}
                      </Text>

                      {task.notes ? (
                        <Text
                          numberOfLines={1}
                          style={[styles.taskNotes, { color: theme.textMuted }]}
                        >
                          {task.notes}
                        </Text>
                      ) : null}

                      <View style={styles.metaRow}>
                        <View style={[styles.priorityDot, { backgroundColor: pColor }]} />
                        <Text style={[styles.metaText, { color: theme.textSecondary }]}>
                          {t(`tasks.categories.${task.category}`)}
                        </Text>
                        {task.dueTime ? (
                          <View style={styles.metaChip}>
                            <Clock size={11} color={theme.textMuted} />
                            <Text style={[styles.metaText, { color: theme.textMuted }]}>
                              {task.dueTime}
                            </Text>
                          </View>
                        ) : null}
                        {task.recurringDaily ? (
                          <View style={styles.metaChip}>
                            <Repeat size={11} color={theme.accent} />
                            <Text style={[styles.metaText, { color: theme.accent }]}>
                              {t('tasks.dailyBadge')}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    </Pressable>

                    <Pressable
                      onPress={() => deleteTask(task.id)}
                      style={styles.deleteBtn}
                    >
                      <Trash2 size={15} color={theme.textMuted} />
                    </Pressable>
                  </View>
                );
              })}
            </GlassCard>
          )}
        </ScrollView>

        {/* Add Task Sheet Modal */}
        <Modal
          visible={modalOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setModalOpen(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalBackdrop}
          >
            <View
              style={[
                styles.modalSheet,
                {
                  backgroundColor: theme.bgSubtle,
                  borderColor: theme.borderStrong,
                  paddingBottom: insets.bottom + 20,
                  maxHeight: '86%',
                },
              ]}
            >
              <View style={styles.modalHeader}>
                <Text style={[styles.modalTitle, { color: theme.textPrimary }]}>
                  {t('tasks.addTask')}
                </Text>
                <Pressable onPress={() => setModalOpen(false)}>
                  <X size={20} color={theme.textSecondary} />
                </Pressable>
              </View>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >

              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder={t('tasks.taskTitle')}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />

              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder={t('tasks.notes')}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />

              <TextInput
                value={dueTime}
                onChangeText={setDueTime}
                placeholder={t('tasks.dueTime')}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    color: theme.textPrimary,
                    backgroundColor: theme.surface,
                    borderColor: theme.border,
                  },
                ]}
              />

              <Text style={[styles.formLabel, { color: theme.textMuted }]}>
                {t('tasks.category')}
              </Text>
              <View style={styles.wrapRow}>
                {(['workout', 'nutrition', 'hydration', 'recovery', 'personal'] as TaskCategory[]).map(
                  (cat) => {
                    const active = category === cat;
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setCategory(cat)}
                        style={[
                          styles.wrapPill,
                          {
                            backgroundColor: active ? theme.accentSoft : theme.surface,
                            borderColor: active ? theme.accentBorder : theme.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.filterText,
                            { color: active ? theme.textPrimary : theme.textSecondary },
                          ]}
                        >
                          {t(`tasks.categories.${cat}`)}
                        </Text>
                      </Pressable>
                    );
                  }
                )}
              </View>

              <Text style={[styles.formLabel, { color: theme.textMuted }]}>
                {t('tasks.priority')}
              </Text>
              <View style={styles.priorityRow}>
                {PRIORITIES.map((p) => {
                  const active = priority === p;
                  const pColor = getPriorityColor(p);
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPriority(p)}
                      style={[
                        styles.priorityPill,
                        {
                          backgroundColor: active ? `${pColor}22` : theme.surface,
                          borderColor: active ? pColor : theme.border,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterText,
                          { color: active ? pColor : theme.textSecondary },
                        ]}
                      >
                        {t(`tasks.priorities.${p}`)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.switchRow}>
                <Text style={[styles.switchLabel, { color: theme.textPrimary }]}>
                  {t('tasks.recurringDaily')}
                </Text>
                <Switch
                  value={recurringDaily}
                  onValueChange={setRecurringDaily}
                  trackColor={{ false: theme.border, true: theme.accent }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <Pressable
                onPress={handleCreate}
                style={[styles.saveBtn, { backgroundColor: theme.accent }]}
              >
                <Text style={styles.saveBtnText}>{t('common.save')}</Text>
              </Pressable>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </AmbientBackdrop>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    zIndex: 20,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '600',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.6,
    marginTop: 2,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    height: 36,
    borderRadius: RADIUS.pill,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    paddingHorizontal: 18,
  },
  sectionGap: {
    marginBottom: 14,
  },
  progressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  progressBig: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  progressPct: {
    fontSize: 16,
    fontWeight: '700',
  },
  progressSub: {
    fontSize: 12,
    marginTop: 2,
    marginBottom: 12,
  },
  track: {
    height: 6,
    borderRadius: 99,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 99,
  },
  filterRow: {
    gap: 8,
    paddingBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 13,
    height: 33,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 14,
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  checkBox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskBody: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 14.5,
    fontWeight: '600',
  },
  taskNotes: {
    fontSize: 12,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 5,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  metaText: {
    fontSize: 11,
    fontWeight: '500',
  },
  deleteBtn: {
    padding: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.72)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  input: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    marginBottom: 10,
  },
  formLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 4,
    marginBottom: 8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  wrapPill: {
    paddingHorizontal: 12,
    height: 32,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  priorityPill: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    marginBottom: 12,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  saveBtn: {
    height: 48,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
