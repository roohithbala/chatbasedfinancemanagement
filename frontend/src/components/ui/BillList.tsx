import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useBills } from '../../store/bills';
import { useAuth } from '../../store/auth';

interface BillListProps {
  groupId: string;
}

const BillList = ({ groupId }: BillListProps) => {
  const { bills, loading, getBillsForGroup, markBillAsPaid } = useBills();
  const groupBills = bills[groupId] || [];
  const { user } = useAuth();

  useEffect(() => {
    getBillsForGroup(groupId).catch(console.error);
  }, [groupId, getBillsForGroup]);

  const handleMarkAsPaid = async (billId: string) => {
    try {
      await markBillAsPaid(billId);
      Alert.alert('Success', 'Bill marked as paid');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to mark bill as paid');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading && bills[groupId]?.length === 0) {
    return (
      <View style={styles.container}>
        <Text>Loading bills...</Text>
      </View>
    );
  }

  if (!bills[groupId] || bills[groupId].length === 0) {
    return (
      <View style={styles.container}>
        <Text>No bills found</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={bills[groupId] || []}
      keyExtractor={(item) => item._id}
      renderItem={({ item }) => {
        const userShare = item.shares.find(
          (share) => share.user._id === user?.id
        );
        const isPaid = userShare?.status === 'PAID';

        return (
          <View style={styles.billItem}>
            <View style={styles.billHeader}>
              <Text style={styles.description}>{item.description}</Text>
              <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
            </View>

            <View style={styles.billDetails}>
              <View>
                <Text style={styles.label}>Total Amount</Text>
                <Text style={styles.amount}>₹{item.amount.toFixed(2)}</Text>
              </View>
              {userShare && (
                <View>
                  <Text style={styles.label}>Your Share</Text>
                  <Text style={styles.amount}>
                    ₹{userShare.amount.toFixed(2)}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.billFooter}>
              <Text style={styles.createdBy}>
                Added by {item.createdBy.username}
              </Text>
              {userShare && !isPaid && (
                <TouchableOpacity
                  style={styles.payButton}
                  onPress={() => handleMarkAsPaid(item._id)}
                >
                  <Text style={styles.payButtonText}>Mark as Paid</Text>
                </TouchableOpacity>
              )}
              {isPaid && (
                <View style={styles.paidBadge}>
                  <Text style={styles.paidText}>Paid</Text>
                </View>
              )}
            </View>
          </View>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  billItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  billHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
  billDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  amount: {
    fontSize: 18,
    fontWeight: '600',
  },
  billFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  createdBy: {
    fontSize: 12,
    color: '#666',
  },
  payButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  payButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  paidBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  paidText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default BillList;
