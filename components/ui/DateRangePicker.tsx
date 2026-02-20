import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

interface DateRangePickerProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (startDate: Date | null, endDate: Date | null) => void;
  startDate: Date | null;
  endDate: Date | null;
}

export default function DateRangePicker({
  visible,
  onClose,
  onSelect,
  startDate,
  endDate,
}: DateRangePickerProps) {
  const [tempStartDate, setTempStartDate] = useState<Date | null>(startDate);
  const [tempEndDate, setTempEndDate] = useState<Date | null>(endDate);
  const [selectingStart, setSelectingStart] = useState(true);

  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const formatDate = (date: Date | null): string => {
    if (!date) return '';
    return date.toISOString().split('T')[0];
  };

  const formatDisplayDate = (date: Date | null): string => {
    if (!date) return 'Not selected';
    const options: Intl.DateTimeFormatOptions = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    };
    return date.toLocaleDateString('en-GB', options);
  };

  const handleDateSelect = (date: Date) => {
    if (selectingStart) {
      setTempStartDate(date);
      // If end date exists and is before the new start date, clear it
      if (tempEndDate && date > tempEndDate) {
        setTempEndDate(null);
      }
      setSelectingStart(false);
    } else {
      // End date must be after start date
      if (tempStartDate && date >= tempStartDate) {
        setTempEndDate(date);
      }
    }
  };

  const handleConfirm = () => {
    onSelect(tempStartDate, tempEndDate);
    onClose();
  };

  const handleReset = () => {
    setTempStartDate(null);
    setTempEndDate(null);
    setSelectingStart(true);
  };

  // Generate calendar days for current month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const renderCalendar = () => {
    const year = currentYear;
    const month = currentMonth;
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days = [];

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(<View key={`empty-${i}`} style={styles.dayCell} />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const isSelectedStart = tempStartDate && formatDate(tempStartDate) === formatDate(date);
      const isSelectedEnd = tempEndDate && formatDate(tempEndDate) === formatDate(date);
      const isInRange = tempStartDate && tempEndDate && 
        date >= tempStartDate && date <= tempEndDate;
      const isPast = date < new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const isDisabled = isPast || (tempStartDate && date < tempStartDate && !selectingStart);

      days.push(
        <TouchableOpacity
          key={day}
          style={[
            styles.dayCell,
            isSelectedStart && styles.selectedStart,
            isSelectedEnd && styles.selectedEnd,
            isInRange && !isSelectedStart && !isSelectedEnd && styles.inRange,
            isDisabled && styles.disabledDay,
          ]}
          onPress={() => !isDisabled && handleDateSelect(date)}
          disabled={isDisabled}
        >
          <Text
            style={[
              styles.dayText,
              (isSelectedStart || isSelectedEnd) && styles.selectedText,
              isInRange && !isSelectedStart && !isSelectedEnd && styles.inRangeText,
              isDisabled && styles.disabledText,
            ]}
          >
            {day}
          </Text>
        </TouchableOpacity>
      );
    }

    return days;
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Dates</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.dateDisplay}>
            <View style={styles.dateItem}>
              <Text style={styles.dateLabel}>Start Date</Text>
              <Text style={[styles.dateValue, !tempStartDate && styles.placeholder]}>
                {formatDisplayDate(tempStartDate)}
              </Text>
            </View>
            <View style={styles.dateItem}>
              <Text style={styles.dateLabel}>End Date</Text>
              <Text style={[styles.dateValue, !tempEndDate && styles.placeholder]}>
                {formatDisplayDate(tempEndDate)}
              </Text>
            </View>
          </View>

          <View style={styles.instruction}>
            <Text style={styles.instructionText}>
              {selectingStart
                ? 'Select start date'
                : tempEndDate
                ? 'Dates selected'
                : 'Select end date'}
            </Text>
          </View>

          <ScrollView style={styles.calendarContainer}>
            <View style={styles.calendar}>
              <View style={styles.weekDays}>
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <View key={day} style={styles.weekDay}>
                    <Text style={styles.weekDayText}>{day}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.daysGrid}>{renderCalendar()}</View>
            </View>
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
              <Text style={styles.resetButtonText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.confirmButton,
                (!tempStartDate || !tempEndDate) && styles.confirmButtonDisabled,
              ]}
              onPress={handleConfirm}
              disabled={!tempStartDate || !tempEndDate}
            >
              <Text style={styles.confirmButtonText}>Confirm</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#1E293B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  dateDisplay: {
    flexDirection: 'row',
    padding: 24,
    gap: 16,
  },
  dateItem: {
    flex: 1,
  },
  dateLabel: {
    fontSize: 14,
    color: '#94A3B8',
    marginBottom: 8,
  },
  dateValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  placeholder: {
    color: '#64748B',
  },
  instruction: {
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  instructionText: {
    fontSize: 16,
    color: '#94A3B8',
    textAlign: 'center',
  },
  calendarContainer: {
    maxHeight: 400,
  },
  calendar: {
    padding: 24,
  },
  weekDays: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  weekDay: {
    flex: 1,
    alignItems: 'center',
  },
  weekDayText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#94A3B8',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  dayText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  selectedStart: {
    backgroundColor: '#4A90E2',
    borderRadius: 8,
  },
  selectedEnd: {
    backgroundColor: '#4A90E2',
    borderRadius: 8,
  },
  inRange: {
    backgroundColor: 'rgba(74, 144, 226, 0.3)',
  },
  selectedText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  inRangeText: {
    color: '#FFFFFF',
  },
  disabledDay: {
    opacity: 0.3,
  },
  disabledText: {
    color: '#64748B',
  },
  actions: {
    flexDirection: 'row',
    padding: 24,
    gap: 16,
  },
  resetButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: '#4A90E2',
    alignItems: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.5,
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
