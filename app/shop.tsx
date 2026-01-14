import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { COLORS } from '@/src/constants/game';
import { useGameStore } from '@/src/store/gameStore';

interface SkinItem {
    id: string;
    type: 'shape' | 'icon';
    name: string;
    price: number;
    description: string;
    iconName: keyof typeof MaterialCommunityIcons.glyphMap;
}

const ITEMS: SkinItem[] = [
    {
        id: 'default',
        type: 'shape',
        name: 'Classic',
        price: 0,
        description: 'The original aerodynamic shape.',
        iconName: 'circle'
    },
    {
        id: 'square',
        type: 'shape',
        name: 'Cube',
        price: 50,
        description: 'Sharp edges for precision jumping.',
        iconName: 'square'
    },
    {
        id: 'rounded',
        type: 'shape',
        name: 'Soft Box',
        price: 100,
        description: 'A friendly square with rounded corners.',
        iconName: 'square-rounded'
    },
    {
        id: 'diamond',
        type: 'shape',
        name: 'Diamond',
        price: 200,
        description: 'Shine bright like a diamond.',
        iconName: 'cards-diamond'
    },
    {
        id: 'soccer',
        type: 'icon',
        name: 'Soccer',
        price: 300,
        description: 'For the true fan.',
        iconName: 'soccer'
    },
    {
        id: 'dog',
        type: 'icon',
        name: 'Doggo',
        price: 400,
        description: 'Man\'s best friend.',
        iconName: 'dog'
    },
    {
        id: 'ghost',
        type: 'icon',
        name: 'Ghost',
        price: 500,
        description: 'Boo! Did I scare you?',
        iconName: 'ghost'
    },
    {
        id: 'skull',
        type: 'icon',
        name: 'Skull',
        price: 600,
        description: 'Hardcore mode.',
        iconName: 'skull'
    },
    {
        id: 'heart',
        type: 'icon',
        name: 'Love',
        price: 350,
        description: 'Spread the love.',
        iconName: 'heart'
    },
    {
        id: 'flash',
        type: 'icon',
        name: 'Flash',
        price: 450,
        description: 'Fast as lightning!',
        iconName: 'flash'
    },
    {
        id: 'basketball',
        type: 'icon',
        name: 'Hoops',
        price: 300,
        description: 'Slam dunk!',
        iconName: 'basketball'
    },
    {
        id: 'bird',
        type: 'icon',
        name: 'Flappy',
        price: 500,
        description: 'The classic flapper.',
        iconName: 'bird'
    }
];

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const GAP = 16;
const ITEM_WIDTH = (width - 40 - (GAP * (COLUMN_COUNT - 1))) / COLUMN_COUNT;

export default function ShopScreen() {
    const router = useRouter();
    const {
        totalStars,
        unlockedSkins,
        equippedSkin,
        unlockSkin,
        equipSkin
    } = useGameStore();

    const [selectedId, setSelectedId] = useState<string | null>(null);

    const handleItemPress = (item: SkinItem) => {
        setSelectedId(item.id === selectedId ? null : item.id);
    };

    const handleBuy = (item: SkinItem) => {
        if (totalStars >= item.price) {
            const success = unlockSkin(item.id, item.price);
            if (success) {
                // Alert.alert('Success', `You unlocked ${item.name}!`);
            } else {
                Alert.alert('Error', 'Something went wrong.');
            }
        } else {
            Alert.alert('Insufficient Funds', `You need ${item.price - totalStars} more stars.`);
        }
    };

    const handleEquip = (item: SkinItem) => {
        equipSkin(item.id);
    };

    const renderItem = ({ item }: { item: SkinItem }) => {
        const isUnlocked = unlockedSkins.includes(item.id);
        const isEquipped = equippedSkin === item.id;
        const isSelected = selectedId === item.id;

        return (
            <TouchableOpacity
                style={[
                    styles.gridItem,
                    isSelected && styles.gridItemSelected,
                    isEquipped && styles.gridItemEquipped
                ]}
                onPress={() => handleItemPress(item)}
                activeOpacity={0.9}
            >
                {isEquipped && (
                    <View style={styles.equippedBadge}>
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.GREEN} />
                    </View>
                )}

                <View style={[styles.iconContainer, isEquipped && { backgroundColor: COLORS.GREEN }]}>
                    <MaterialCommunityIcons
                        name={item.iconName}
                        size={40}
                        color={isEquipped ? COLORS.BACKGROUND : COLORS.WHITE}
                    />
                </View>

                <View style={styles.itemInfoContainer}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>

                    {!isUnlocked && (
                        <View style={styles.priceTag}>
                            <MaterialCommunityIcons name="star" size={12} color={COLORS.YELLOW} />
                            <Text style={styles.priceText}>{item.price}</Text>
                        </View>
                    )}
                    {isUnlocked && !isEquipped && (
                        <Text style={styles.ownedText}>OWNED</Text>
                    )}
                    {isEquipped && (
                        <Text style={[styles.ownedText, { color: COLORS.GREEN, fontWeight: '900' }]}>EQUIPPED</Text>
                    )}
                </View>
            </TouchableOpacity>
        );
    };

    const selectedItem = ITEMS.find(i => i.id === selectedId);
    const isSelectedUnlocked = selectedItem ? unlockedSkins.includes(selectedItem.id) : false;
    const isSelectedEquipped = selectedItem ? equippedSkin === selectedItem.id : false;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={COLORS.WHITE} />
                </TouchableOpacity>
                <Text style={styles.title}>SHOP</Text>
                <View style={styles.balanceContainer}>
                    <MaterialCommunityIcons name="star" size={20} color={COLORS.YELLOW} />
                    <Text style={styles.balanceText}>{totalStars}</Text>
                </View>
            </View>

            <FlatList
                key={COLUMN_COUNT}
                data={ITEMS}
                renderItem={renderItem}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                columnWrapperStyle={{ gap: GAP }}
                numColumns={COLUMN_COUNT}
                showsVerticalScrollIndicator={false}
            />

            {/* Bottom Action Panel */}
            {selectedItem && (
                <View style={styles.actionPanel}>
                    <View style={styles.panelHeader}>
                        <Text style={styles.panelTitle}>{selectedItem.name}</Text>
                        <Text style={styles.panelDesc}>{selectedItem.description}</Text>
                    </View>
                    <View style={styles.panelButtons}>
                        {!isSelectedUnlocked ? (
                            <TouchableOpacity
                                style={[styles.mainActionButton, totalStars < selectedItem.price && styles.disabledButton]}
                                onPress={() => handleBuy(selectedItem)}
                                disabled={totalStars < selectedItem.price}
                            >
                                <Text style={styles.mainActionButtonText}>Unlock for {selectedItem.price}</Text>
                                <MaterialCommunityIcons name="star" size={18} color={COLORS.YELLOW} />
                            </TouchableOpacity>
                        ) : (
                            !isSelectedEquipped ? (
                                <TouchableOpacity
                                    style={[styles.mainActionButton, { backgroundColor: COLORS.BLUE }]}
                                    onPress={() => handleEquip(selectedItem)}
                                >
                                    <Text style={styles.mainActionButtonText}>Equip Skin</Text>
                                </TouchableOpacity>
                            ) : (
                                <View style={[styles.mainActionButton, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
                                    <Text style={[styles.mainActionButtonText, { color: 'rgba(255,255,255,0.5)' }]}>Equipped</Text>
                                    <Ionicons name="checkmark" size={18} color="rgba(255,255,255,0.5)" />
                                </View>
                            )
                        )}
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.BACKGROUND,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 60,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: 'rgba(255,255,255,0.02)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(255,255,255,0.05)',
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        marginRight: 16,
    },
    title: {
        flex: 1,
        fontSize: 24,
        fontWeight: '900',
        color: COLORS.WHITE,
        letterSpacing: 2,
    },
    balanceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 204, 0, 0.1)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255, 204, 0, 0.3)',
        gap: 6,
    },
    balanceText: {
        fontSize: 16,
        fontWeight: '800',
        color: COLORS.YELLOW,
    },
    listContent: {
        padding: 20,
        paddingBottom: 180, // Space for bottom panel
    },
    gridItem: {
        width: ITEM_WIDTH,
        backgroundColor: 'rgba(255,255,255,0.04)',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.12)',
        alignItems: 'center',
        paddingVertical: 24,
        paddingHorizontal: 12,
        marginBottom: 16,
        // subtle depth
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 2,
    },
    gridItemSelected: {
        borderColor: COLORS.PURPLE,
        backgroundColor: 'rgba(136, 0, 255, 0.12)',
    },
    gridItemEquipped: {
        borderColor: COLORS.GREEN,
        backgroundColor: 'rgba(0, 255, 136, 0.12)',
    },
    equippedBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: 'rgba(255,255,255,0.08)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    itemInfoContainer: {
        alignItems: 'center',
        minHeight: 50, // Ensure consistent height for items with/without price tag
        justifyContent: 'center',
    },
    itemName: {
        fontSize: 16,
        fontWeight: '700',
        color: COLORS.WHITE,
        marginBottom: 6,
    },
    priceTag: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
        backgroundColor: 'rgba(255,204,0,0.12)',
    },
    priceText: {
        fontSize: 13,
        fontWeight: '600',
        color: COLORS.YELLOW,
    },
    ownedText: {
        fontSize: 12,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.6)',
        marginTop: 4,
    },
    actionPanel: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#111',
        paddingHorizontal: 24,
        paddingTop: 20,
        paddingBottom: 30,
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.12)',
        // subtle glow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -6 },
        shadowOpacity: 0.25,
        shadowRadius: 12,
        elevation: 12,
    },
    panelHeader: {
        marginBottom: 20,
    },
    panelTitle: {
        fontSize: 24,
        fontWeight: '800',
        color: COLORS.WHITE,
        marginBottom: 8,
    },
    panelDesc: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.6)',
        lineHeight: 20,
    },
    panelButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    mainActionButton: {
        flex: 1,
        flexDirection: 'row',
        height: 48,
        backgroundColor: COLORS.PURPLE,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    mainActionButtonText: {
        fontSize: 15,
        fontWeight: '600',
        color: COLORS.WHITE,
    },
    disabledButton: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        opacity: 0.5,
    },
});
